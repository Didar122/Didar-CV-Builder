/**
 * elements/base.js
 * Base Element Model definition & Element Factory for all CV visual nodes.
 * Extended with new Geometric Shapes, Modifier Points, Borders, Shadows & Gradients.
 */

class BaseElement {
    constructor(data = {}) {
        this.id = data.id || `elem_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;
        this.type = data.type || 'text';
        this.x = data.x ?? 20; // Position in mm
        this.y = data.y ?? 20;
        this.width = data.width ?? 100; // Width in mm
        this.height = data.height ?? 30; // Height in mm
        this.rotation = data.rotation ?? 0; // Degrees (0-360)
        this.zIndex = data.zIndex ?? 10;
        this.locked = data.locked ?? false;
        this.hidden = data.hidden ?? false;
        this.opacity = data.opacity ?? 1.0;
        this.parentId = data.parentId || null;

        // Custom modifier point handle (percentage offset 0-100)
        this.modifierPoint = data.modifierPoint || { x: 50, y: 50 };

        this.style = {
            backgroundColor: 'transparent',
            borderWidth: 0,
            borderColor: '#000000',
            borderStyle: 'solid', // 'solid' | 'dashed' | 'dotted'
            borderRadius: 0,
            
            // Drop Shadow Properties
            shadowOffsetX: 0,
            shadowOffsetY: 0,
            shadowBlur: 0,
            shadowColor: 'rgba(0,0,0,0)',

            // Fill Type: 'solid' | 'gradient_linear' | 'gradient_radial'
            fillType: 'solid',
            gradientColorStart: '#3b82f6',
            gradientColorEnd: '#9333ea',
            gradientAngle: 90,

            ...data.style
        };

        this.content = {
            ...data.content
        };
    }

    toJSON() {
        return {
            id: this.id,
            type: this.type,
            x: this.x,
            y: this.y,
            width: this.width,
            height: this.height,
            rotation: this.rotation,
            zIndex: this.zIndex,
            locked: this.locked,
            hidden: this.hidden,
            opacity: this.opacity,
            parentId: this.parentId,
            modifierPoint: { ...this.modifierPoint },
            style: { ...this.style },
            content: { ...this.content }
        };
    }
}

/**
 * Text Element Subclass
 */
class TextElement extends BaseElement {
    constructor(data = {}) {
        super({
            type: 'text',
            width: 170,
            height: 15,
            ...data
        });

        this.style = {
            fontFamily: 'Vazirmatn',
            fontSize: 12,
            fontWeight: 400,
            fontStyle: 'normal',
            textDecoration: 'none',
            color: '#0f172a',
            align: 'right',
            dir: 'rtl',
            lineHeight: 1.5,
            letterSpacing: 0,
            ...data.style
        };

        this.content = {
            text: data.content?.text || 'دەقی نوێ بنووسە...',
            placeholder: data.content?.placeholder || 'دەق...',
            isRich: true,
            ...data.content
        };
    }
}

/**
 * Heading Element Subclass
 */
class HeadingElement extends TextElement {
    constructor(data = {}) {
        super({
            type: 'heading',
            width: 170,
            height: 14,
            ...data
        });

        this.style = {
            fontFamily: 'Vazirmatn',
            fontSize: 18,
            fontWeight: 700,
            color: '#1e293b',
            align: 'right',
            dir: 'rtl',
            lineHeight: 1.3,
            borderBottomWidth: 0,
            borderBottomColor: '#2563eb',
            ...data.style
        };

        this.content = {
            text: data.content?.text || 'سەردێڕی نوێ',
            placeholder: 'سەردێڕ...',
            ...data.content
        };
    }
}

/**
 * Image / Profile Image Element Subclass
 */
class ImageElement extends BaseElement {
    constructor(data = {}) {
        super({
            type: 'image',
            width: 45,
            height: 45,
            ...data
        });

        this.style = {
            maskShape: data.style?.maskShape || 'circle', // 'circle' | 'rounded_rect' | 'hexagon' | 'octagon' | 'shield' | 'diamond' | 'squircle'
            borderRadius: 50,
            objectFit: 'cover',
            borderWidth: 2,
            borderColor: '#ffffff',
            borderStyle: 'solid',
            shadowBlur: 6,
            shadowOffsetY: 4,
            shadowColor: 'rgba(0,0,0,0.15)',
            ...data.style
        };

        this.content = {
            src: data.content?.src || 'assets/images/default-avatar.png',
            alt: data.content?.alt || 'وێنەی پڕۆفایل',
            ...data.content
        };
    }
}

/**
 * Shape Element Subclass with Geometric SVG Shapes
 */
class ShapeElement extends BaseElement {
    constructor(data = {}) {
        super({
            type: 'shape',
            width: 50,
            height: 50,
            zIndex: 2,
            ...data
        });

        this.style = {
            shapeType: data.style?.shapeType || 'rectangle', // 'rectangle' | 'circle' | 'triangle' | 'crescent' | 'arrow' | 'heart' | 'parallelogram' | 'diamond' | 'star'
            backgroundColor: '#3b82f6',
            borderWidth: 0,
            borderColor: '#1d4ed8',
            borderStyle: 'solid',
            borderRadius: 0,
            fillType: 'solid',
            ...data.style
        };
    }
}

/**
 * Line Element Subclass
 */
class LineElement extends BaseElement {
    constructor(data = {}) {
        super({
            type: 'line',
            width: 170,
            height: 2,
            ...data
        });

        this.style = {
            backgroundColor: '#cbd5e1',
            lineStyle: 'solid',
            ...data.style
        };
    }
}

/**
 * Icon Element Subclass
 */
class IconElement extends BaseElement {
    constructor(data = {}) {
        super({
            type: 'icon',
            width: 8,
            height: 8,
            ...data
        });

        this.style = {
            color: '#2563eb',
            ...data.style
        };

        this.content = {
            iconName: data.content?.iconName || 'phone',
            ...data.content
        };
    }
}

/**
 * Element Factory helper
 */
function createElement(type, data = {}) {
    switch (type) {
        case 'text': return new TextElement(data);
        case 'heading': return new HeadingElement(data);
        case 'image': return new ImageElement(data);
        case 'shape': return new ShapeElement(data);
        case 'line': return new LineElement(data);
        case 'icon': return new IconElement(data);
        default: return new BaseElement({ type, ...data });
    }
}
