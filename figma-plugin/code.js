"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
/// <reference types="@figma/plugin-typings" />
figma.showUI(__html__, { width: 400, height: 350 });
figma.ui.onmessage = (msg) => __awaiter(void 0, void 0, void 0, function* () {
    if (msg.type === 'generate') {
        const nodesData = msg.data;
        try {
            // Create elements
            const createdNodes = [];
            for (const nodeData of nodesData) {
                const node = yield createNode(nodeData);
                if (node)
                    createdNodes.push(node);
            }
            // Group and view
            if (createdNodes.length > 0) {
                figma.currentPage.selection = createdNodes;
                figma.viewport.scrollAndZoomIntoView(createdNodes);
            }
            figma.notify("Figma layers generated successfully!");
        }
        catch (e) {
            console.error(e);
            figma.notify("Error generating layers: " + e, { error: true });
        }
    }
});
function createNode(data) {
    return __awaiter(this, void 0, void 0, function* () {
        if (data.type === 'FRAME' || !data.type) { // Default to frame if type is missing but has children
            const frame = figma.createFrame();
            if (data.name)
                frame.name = data.name;
            // Position and Size
            if (typeof data.x === 'number')
                frame.x = data.x;
            if (typeof data.y === 'number')
                frame.y = data.y;
            if (data.width && data.height)
                frame.resize(data.width, data.height);
            if (typeof data.rotation === 'number')
                frame.rotation = data.rotation;
            if (typeof data.opacity === 'number')
                frame.opacity = data.opacity;
            // Auto Layout settings
            if (data.layoutMode) {
                frame.layoutMode = data.layoutMode; // "HORIZONTAL" | "VERTICAL" | "NONE"
                if (data.primaryAxisSizingMode)
                    frame.primaryAxisSizingMode = data.primaryAxisSizingMode; // "FIXED" | "AUTO"
                if (data.counterAxisSizingMode)
                    frame.counterAxisSizingMode = data.counterAxisSizingMode; // "FIXED" | "AUTO"
                if (data.itemSpacing)
                    frame.itemSpacing = data.itemSpacing;
                if (data.paddingTop)
                    frame.paddingTop = data.paddingTop;
                if (data.paddingBottom)
                    frame.paddingBottom = data.paddingBottom;
                if (data.paddingLeft)
                    frame.paddingLeft = data.paddingLeft;
                if (data.paddingRight)
                    frame.paddingRight = data.paddingRight;
                if (data.cornerRadius)
                    frame.cornerRadius = data.cornerRadius;
            }
            // Color (Solid Fill)
            if (data.backgroundColor) {
                const color = hexToRgb(data.backgroundColor);
                if (color) {
                    frame.fills = [{ type: 'SOLID', color }];
                }
            }
            else if (data.fills && Array.isArray(data.fills)) {
                // Fallback for more complex fill objects
                frame.fills = data.fills;
            }
            // Strokes
            if (data.strokeWeight)
                frame.strokeWeight = data.strokeWeight;
            if (data.strokeColor) {
                const color = hexToRgb(data.strokeColor);
                if (color)
                    frame.strokes = [{ type: 'SOLID', color }];
            }
            // Children
            if (data.children && Array.isArray(data.children)) {
                for (const childData of data.children) {
                    const childNode = yield createNode(childData);
                    if (childNode)
                        frame.appendChild(childNode);
                }
            }
            return frame;
        }
        else if (data.type === 'TEXT') {
            const textNode = figma.createText();
            if (data.name)
                textNode.name = data.name;
            // Position and Size
            if (typeof data.x === 'number')
                textNode.x = data.x;
            if (typeof data.y === 'number')
                textNode.y = data.y;
            if (typeof data.rotation === 'number')
                textNode.rotation = data.rotation;
            if (typeof data.opacity === 'number')
                textNode.opacity = data.opacity;
            // Font loading is required before changing text
            const family = data.fontFamily || "Inter";
            const style = data.fontWeight === 'Bold' || data.fontWeight === 700 ? 'Bold' : 'Regular';
            const fontName = { family, style };
            try {
                yield figma.loadFontAsync(fontName);
                textNode.fontName = fontName;
            }
            catch (e) {
                // Fallback to Inter Regular if requested font fails
                yield figma.loadFontAsync({ family: "Inter", style: "Regular" });
                textNode.fontName = { family: "Inter", style: "Regular" };
            }
            if (data.characters || data.text)
                textNode.characters = data.characters || data.text;
            if (data.fontSize)
                textNode.fontSize = data.fontSize;
            if (data.letterSpacing)
                textNode.letterSpacing = { value: data.letterSpacing, unit: 'PIXELS' };
            if (data.textAlignHorizontal) {
                textNode.textAlignHorizontal = data.textAlignHorizontal;
            }
            if (data.textAlignVertical) {
                textNode.textAlignVertical = data.textAlignVertical;
            }
            if (data.color) {
                const color = hexToRgb(data.color);
                if (color) {
                    textNode.fills = [{ type: 'SOLID', color }];
                }
            }
            return textNode;
        }
        else if (data.type === 'RECTANGLE') {
            const rectNode = figma.createRectangle();
            if (data.name)
                rectNode.name = data.name;
            // Position and Size
            if (typeof data.x === 'number')
                rectNode.x = data.x;
            if (typeof data.y === 'number')
                rectNode.y = data.y;
            if (data.width && data.height)
                rectNode.resize(data.width, data.height);
            if (typeof data.rotation === 'number')
                rectNode.rotation = data.rotation;
            if (typeof data.opacity === 'number')
                rectNode.opacity = data.opacity;
            if (data.backgroundColor) {
                const color = hexToRgb(data.backgroundColor);
                if (color)
                    rectNode.fills = [{ type: 'SOLID', color }];
            }
            return rectNode;
        }
        return null;
    });
}
// Utility: convert hex to RGB object {r,g,b}
function hexToRgb(hex) {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
        r: parseInt(result[1], 16) / 255,
        g: parseInt(result[2], 16) / 255,
        b: parseInt(result[3], 16) / 255
    } : null;
}
