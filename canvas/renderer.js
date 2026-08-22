/**
 * canvas/renderer.js
 * Visual Canvas Renderer: Transforms document state into precise DOM elements.
 * Supports custom SVGs (triangle, crescent, arrow, heart, parallelogram, diamond, star),
 * profile masks, drop shadows, linear/radial gradients, and yellow modifier point overlay.
 */
const MM_TO_PX = 3.7795275591;

class CanvasRenderer {
    constructor() {
        this.containerEl = null;
        this.pageEl = null;
        this.selectionOverlayEl = null;
    }

    mount(containerId = 'page-elements-container') {
        this.containerEl = document.getElementById(containerId);
        this.pageEl = document.getElementById('document-page');
        this.selectionOverlayEl = document.getElementById('selection-overlay');

        if (!this.containerEl) return;

        events.on('state:change', (e) => this.onStateChange(e));
        events.on('page:change', () => this.renderFullPage());
        events.on('selection:change', (data) => this.renderSelectionHandles(data.selectedIds));

        this.renderFullPage();
    }

    renderFullPage() {
        if (!this.containerEl) return;
        this.containerEl.innerHTML = '';

        const activePage = state.getActivePage();
        if (!activePage) return;

        if (this.pageEl) {
            this.pageEl.style.width = `${state.document.settings.width}mm`;
            this.pageEl.style.height = `${state.document.settings.height}mm`;
            this.pageEl.setAttribute('dir', state.document.settings.defaultDirection || 'rtl');

            // Apply 4-System Page Fill Background (Solid, Linear Gradient, Radial Gradient, Texture)
            const bg = state.document.settings?.pageBackground || {
                fillType: 'solid',
                colorStart: activePage.background || state.document.globalStyles?.colors?.background || '#ffffff'
            };
            const fillType = bg.fillType || 'solid';
            const colorStart = bg.colorStart || state.document.globalStyles?.colors?.background || '#ffffff';
            const colorEnd = bg.colorEnd || '#f1f5f9';
            const opStart = bg.opacityStart ?? 1;
            const opEnd = bg.opacityEnd ?? 1;
            const angle = bg.angle || 90;
            const textureUrl = bg.textureUrl || '';

            const hexToRgba = (hex, op = 1) => {
                if (!hex) return `rgba(255, 255, 255, ${op})`;
                let c = hex.replace('#', '');
                if (c.length === 3) c = c.split('').map(x => x + x).join('');
                const num = parseInt(c, 16);
                if (isNaN(num)) return `rgba(255, 255, 255, ${op})`;
                return `rgba(${(num >> 16) & 255}, ${(num >> 8) & 255}, ${num & 255}, ${op})`;
            };

            let bgCss = hexToRgba(colorStart, opStart);
            if (fillType === 'solid') {
                bgCss = hexToRgba(colorStart, opStart);
            } else if (fillType === 'gradient_linear') {
                bgCss = `linear-gradient(${angle}deg, ${hexToRgba(colorStart, opStart)}, ${hexToRgba(colorEnd, opEnd)})`;
            } else if (fillType === 'gradient_radial') {
                bgCss = `radial-gradient(circle at center, ${hexToRgba(colorStart, opStart)}, ${hexToRgba(colorEnd, opEnd)})`;
            } else if (fillType === 'texture' && textureUrl) {
                bgCss = `url("${textureUrl}") center/cover no-repeat`;
            }

            this.pageEl.style.background = bgCss;
            this.pageEl.classList.toggle('show-grid', !!state.document.settings.showGrid);
        }

        activePage.elements.forEach(elemId => {
            const elemObj = state.document.elementsMap[elemId];
            if (elemObj && !elemObj.hidden) {
                const node = this.createElementDOMNode(elemObj);
                this.containerEl.appendChild(node);
            }
        });

        this.renderSelectionHandles(Array.from(state.selectedElementIds));
    }

    createElementDOMNode(elem) {
        const div = document.createElement('div');
        div.id = `node-${elem.id}`;
        div.className = `cv-element cv-element-${elem.type} ${elem.locked ? 'locked' : ''}`;
        div.dataset.elementId = elem.id;

        const leftPx = elem.x * MM_TO_PX;
        const topPx = elem.y * MM_TO_PX;
        const widthPx = elem.width * MM_TO_PX;
        const heightPx = elem.height * MM_TO_PX;

        div.style.left = `${leftPx}px`;
        div.style.top = `${topPx}px`;
        div.style.width = `${widthPx}px`;
        div.style.height = `${heightPx}px`;
        div.style.transform = `rotate(${elem.rotation || 0}deg)`;
        div.style.zIndex = elem.zIndex;
        div.style.opacity = elem.opacity;

        // Apply Drop Shadow
        if (elem.style.shadowBlur > 0) {
            const sx = elem.style.shadowOffsetX || 0;
            const sy = elem.style.shadowOffsetY || 4;
            const sb = elem.style.shadowBlur || 6;
            const sc = elem.style.shadowColor || 'rgba(0,0,0,0.15)';
            div.style.filter = `drop-shadow(${sx}px ${sy}px ${sb}px ${sc})`;
        } else {
            div.style.filter = 'none';
        }

        switch (elem.type) {
            case 'text':
            case 'heading':
                this.renderTextContent(div, elem);
                break;
            case 'image':
                this.renderImageContent(div, elem);
                break;
            case 'shape':
                this.renderShapeContent(div, elem);
                break;
            case 'line':
                this.renderLineContent(div, elem);
                break;
            case 'icon':
                this.renderIconContent(div, elem);
                break;
            default:
                div.textContent = elem.content?.text || '';
        }

        return div;
    }

    renderElementNode(elem) {
        if (!elem) return;
        const existingNode = document.getElementById(`node-${elem.id}`);
        if (existingNode) {
            const newNode = this.createElementDOMNode(elem);
            existingNode.replaceWith(newNode);
        }
    }

    renderTextContent(containerNode, elem) {
        const textDiv = document.createElement('div');
        textDiv.className = 'cv-text-content w-full h-full';
        const selectedFont = elem.style.fontFamily || 'Vazirmatn';
        textDiv.style.fontFamily = `${selectedFont}, 'Vazirmatn', 'Noto Naskh Arabic', 'Noto Sans Arabic', sans-serif`;
        textDiv.style.fontSize = `${elem.style.fontSize || 12}pt`;
        textDiv.style.fontWeight = elem.style.fontWeight || 400;
        textDiv.style.fontStyle = elem.style.fontStyle || 'normal';
        textDiv.style.textDecoration = elem.style.textDecoration || 'none';
        textDiv.style.color = elem.style.color || '#0f172a';
        textDiv.style.textAlign = elem.style.align || 'right';
        textDiv.style.lineHeight = elem.style.lineHeight || 1.3;
        textDiv.setAttribute('dir', elem.style.dir || 'rtl');
        textDiv.style.unicodeBidi = 'isolate';
        textDiv.style.whiteSpace = 'pre-wrap';

        if (elem.style.borderBottomWidth) {
            textDiv.style.borderBottom = `${elem.style.borderBottomWidth}px solid ${elem.style.borderBottomColor || '#000000'}`;
            textDiv.style.paddingBottom = '4px';
        }

        textDiv.innerText = elem.content?.text || '';
        containerNode.appendChild(textDiv);
    }

    /**
     * Render Profile Image with Shape Masks
     */
    /**
     * Render Profile Image with Shape Masks and modern placeholder text (Issue #12)
     */
    renderImageContent(containerNode, elem) {
        let wrapper = containerNode.querySelector('.profile-mask-wrapper');
        let isNew = false;
        if (!wrapper) {
            wrapper = document.createElement('div');
            wrapper.className = 'profile-mask-wrapper w-full h-full overflow-hidden relative border-box';
            isNew = true;
        }

        const maskShape = elem.style.maskShape || 'circle';
        const modX = elem.modifierPoint?.x ?? 50;
        const modY = elem.modifierPoint?.y ?? 50;

        // Reset both borderRadius and clipPath to prevent shape collisions
        wrapper.style.borderRadius = '0px';
        wrapper.style.clipPath = 'none';

        if (maskShape === 'circle') {
            const cRadius = elem.modifierPoint?.x !== undefined ? Math.max(10, Math.min(50, modX)) : 50;
            wrapper.style.borderRadius = `${cRadius}%`;
        } else if (maskShape === 'square') {
            wrapper.style.borderRadius = '0px';
        } else if (maskShape === 'rounded_rect') {
            const rVal = elem.modifierPoint?.x !== undefined ? Math.max(2, Math.min(50, elem.modifierPoint.x)) : (elem.style.borderRadius || 12);
            wrapper.style.borderRadius = `${rVal}${elem.modifierPoint?.x !== undefined ? '%' : 'px'}`;
        } else if (maskShape === 'diamond') {
            wrapper.style.clipPath = `polygon(${modX}% 0%, 100% ${modY}%, ${modX}% 100%, 0% ${modY}%)`;
        } else if (maskShape === 'hexagon') {
            const hCut = Math.max(10, Math.min(40, modX));
            wrapper.style.clipPath = `polygon(${hCut}% 0%, ${100 - hCut}% 0%, 100% 50%, ${100 - hCut}% 100%, ${hCut}% 100%, 0% 50%)`;
        } else if (maskShape === 'octagon') {
            const oCut = Math.max(10, Math.min(40, modX));
            wrapper.style.clipPath = `polygon(${oCut}% 0%, ${100 - oCut}% 0%, 100% ${oCut}%, 100% ${100 - oCut}%, ${100 - oCut}% 100%, ${oCut}% 100%, 0% ${100 - oCut}%, 0% ${oCut}%)`;
        } else if (maskShape === 'shield') {
            const shieldDepth = Math.max(30, Math.min(85, modY));
            wrapper.style.clipPath = `polygon(0% 0%, 100% 0%, 100% ${shieldDepth}%, 50% 100%, 0% ${shieldDepth}%)`;
        }

        const borderWidth = elem.style.borderWidth || 0;
        if (borderWidth > 0) {
            wrapper.style.border = `${borderWidth}px ${elem.style.borderStyle || 'solid'} ${elem.style.borderColor || '#ffffff'}`;
        } else {
            wrapper.style.border = 'none';
        }

        if (isNew) {
            const imgSrc = elem.content?.src;
            if (imgSrc) {
                const img = document.createElement('img');
                img.className = 'w-full h-full pointer-events-none select-none';
                img.src = imgSrc;
                img.alt = elem.content?.alt || 'وێنەی پڕۆفایل';
                img.style.objectFit = elem.style.objectFit || 'cover';
                img.onerror = () => this.renderImagePlaceholder(wrapper);
                wrapper.appendChild(img);
            } else {
                this.renderImagePlaceholder(wrapper);
            }
            containerNode.appendChild(wrapper);
        } else {
            const existingImg = wrapper.querySelector('img');
            const placeholder = wrapper.querySelector('.placeholder-box');

            if (elem.content?.src) {
                if (existingImg) {
                    if (existingImg.src !== elem.content.src) existingImg.src = elem.content.src;
                } else {
                    if (placeholder) placeholder.remove();
                    const img = document.createElement('img');
                    img.className = 'w-full h-full pointer-events-none select-none';
                    img.src = elem.content.src;
                    img.alt = elem.content?.alt || 'وێنەی پڕۆفایل';
                    img.style.objectFit = elem.style.objectFit || 'cover';
                    img.onerror = () => this.renderImagePlaceholder(wrapper);
                    wrapper.appendChild(img);
                }
            } else if (!placeholder && !existingImg) {
                this.renderImagePlaceholder(wrapper);
            }
        }
    }

    renderImagePlaceholder(wrapper) {
        wrapper.innerHTML = `
            <div class="placeholder-box w-full h-full bg-slate-200 dark:bg-slate-800 flex flex-col items-center justify-center text-slate-600 dark:text-slate-300 p-1 text-center select-none pointer-events-none">
                <i data-lucide="user" class="w-7 h-7 text-indigo-500 mb-0.5"></i>
                <span class="text-[11px] font-extrabold tracking-wide leading-none">وێنەی پڕۆفایل</span>
            </div>
        `;
        if (window.lucide) window.lucide.createIcons({ props: { scope: wrapper } });
    }

    /**
     * Render Shapes & Vector SVGs (24 Shapes + Hollow Border Frames)
     */
    renderShapeContent(containerNode, elem) {
        const shapeType = elem.style.shapeType || 'rectangle';
        const fill = this.computeFillStyle(elem.style);
        const borderWidth = elem.style.borderWidth || 0;
        const borderColor = elem.style.borderColor || '#000000';
        const borderStyle = elem.style.borderStyle || 'solid';

        if (shapeType === 'rectangle' || shapeType === 'square' || shapeType === 'rounded_rectangle') {
            containerNode.style.background = fill;
            // Calculate equal circular corner radius in pixels (prevents elliptical corner distortion on long rectangles)
            const minDimMm = Math.min(elem.width || 45, elem.height || 45);
            const zoom = state.zoomLevel || 1.0;
            const maxRadiusPx = (minDimMm * MM_TO_PX * zoom) * 0.5;
            
            let cornerRadiusPx = 0;
            if (elem.modifierPoint?.x !== undefined) {
                const ratio = Math.max(0, Math.min(100, elem.modifierPoint.x)) / 100;
                cornerRadiusPx = Math.round(maxRadiusPx * ratio);
            } else if (elem.style.borderRadius) {
                cornerRadiusPx = typeof elem.style.borderRadius === 'number' ? Math.round(maxRadiusPx * (elem.style.borderRadius / 50)) : parseInt(elem.style.borderRadius) || 0;
            } else {
                cornerRadiusPx = Math.round(maxRadiusPx * 0.3); // Default clean circular rounded corner
            }

            containerNode.style.borderRadius = `${cornerRadiusPx}px`;
            if (borderWidth > 0) {
                containerNode.style.border = `${borderWidth}px ${borderStyle} ${borderColor}`;
            } else {
                containerNode.style.border = 'none';
            }
            return;
        }

        if (shapeType === 'circle' && (!elem.modifierPoint || Math.abs(50 - elem.modifierPoint.x) < 6)) {
            containerNode.style.background = fill;
            containerNode.style.borderRadius = '50%';
            if (borderWidth > 0) {
                containerNode.style.border = `${borderWidth}px ${borderStyle} ${borderColor}`;
            } else {
                containerNode.style.border = 'none';
            }
            return;
        }

        // SVG Vector Rendering for Custom Shapes & Hollow Frames
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('width', '100%');
        svg.setAttribute('height', '100%');
        svg.setAttribute('viewBox', '0 0 100 100');
        svg.setAttribute('preserveAspectRatio', 'none');
        svg.style.overflow = 'visible';

        const modX = elem.modifierPoint?.x ?? 50;
        const modY = elem.modifierPoint?.y ?? 50;

        let pathD = '';
        let isHollowFrame = false;

        switch (shapeType) {
            case 'circle':
                const centerDist = Math.abs(50 - modX);
                const innerDonutR = centerDist < 6 ? 0 : Math.max(0, Math.min(46, Math.round(centerDist * 0.92)));
                if (innerDonutR === 0) {
                    pathD = 'M 50 0 A 50 50 0 1 1 50 100 A 50 50 0 1 1 50 0 Z';
                    isHollowFrame = false;
                } else {
                    pathD = `M 50 0 A 50 50 0 1 1 50 100 A 50 50 0 1 1 50 0 Z M 50 ${50 - innerDonutR} A ${innerDonutR} ${innerDonutR} 0 1 0 50 ${50 + innerDonutR} A ${innerDonutR} ${innerDonutR} 0 1 0 50 ${50 - innerDonutR} Z`;
                    isHollowFrame = true;
                }
                break;
            case 'triangle':
                const topX = Math.max(0, Math.min(100, modX));
                pathD = `M ${topX} 0 L 100 100 L 0 100 Z`;
                break;
            case 'arrow':
            case 'arrow_right':
                const neckY = Math.max(10, Math.min(90, modY));
                const headX = Math.max(20, Math.min(90, modX));
                pathD = `M 0 ${neckY / 2} L ${headX} ${neckY / 2} L ${headX} 0 L 100 50 L ${headX} 100 L ${headX} ${100 - neckY / 2} L 0 ${100 - neckY / 2} Z`;
                break;
            case 'arrow_left':
                const nY2 = Math.max(10, Math.min(90, modY));
                const hX2 = Math.max(10, Math.min(80, modX));
                pathD = `M 100 ${nY2 / 2} L ${hX2} ${nY2 / 2} L ${hX2} 0 L 0 50 L ${hX2} 100 L ${hX2} ${100 - nY2 / 2} L 100 ${100 - nY2 / 2} Z`;
                break;
            case 'parallelogram':
                const skew = Math.max(5, Math.min(45, modX));
                pathD = `M ${skew} 0 L 100 0 L ${100 - skew} 100 L 0 100 Z`;
                break;
            case 'diamond':
                const dTop = Math.max(5, Math.min(95, modY));
                pathD = `M 50 0 L 100 ${dTop} L 50 100 L 0 ${dTop} Z`;
                break;
            case 'star':
            case 'star_5':
                const innerR = Math.max(10, Math.min(45, modX));
                pathD = this.computeStarPath(5, 50, innerR);
                break;
            case 'star_8':
                const innerR8 = Math.max(10, Math.min(45, modX));
                pathD = this.computeStarPath(8, 50, innerR8);
                break;
            case 'heart':
                const hDip = Math.max(5, Math.min(45, modY));
                pathD = `M 50 ${hDip} C 50 ${hDip - 15}, 20 -5, 5 20 C -12 48, 50 95, 50 95 C 50 95, 112 48, 95 20 C 80 -5, 50 ${hDip - 15}, 50 ${hDip} Z`;
                break;
            case 'crescent':
                const innerRadius = Math.max(20, Math.min(45, Math.round(modX * 0.5 + 15)));
                pathD = `M 50 5 A 45 45 0 1 1 50 95 A ${innerRadius} 45 0 1 0 50 5 Z`;
                break;
            case 'hexagon':
                const hCut = Math.max(5, Math.min(45, modX));
                pathD = `M ${hCut} 0 L ${100 - hCut} 0 L 100 50 L ${100 - hCut} 100 L ${hCut} 100 L 0 50 Z`;
                break;
            case 'octagon':
                const oCut = Math.max(5, Math.min(45, modX));
                pathD = `M ${oCut} 0 L ${100 - oCut} 0 L 100 ${oCut} L 100 ${100 - oCut} L ${100 - oCut} 100 L ${oCut} 100 L 0 ${100 - oCut} L 0 ${oCut} Z`;
                break;
            case 'pentagon':
                const pPointY = Math.max(0, Math.min(45, modY));
                pathD = `M 50 ${pPointY} L 100 38 L 81 100 L 19 100 L 0 38 Z`;
                break;
            case 'cross':
                const cWidth = Math.max(10, Math.min(40, modX));
                pathD = `M ${50 - cWidth} 0 L ${50 + cWidth} 0 L ${50 + cWidth} ${50 - cWidth} L 100 ${50 - cWidth} L 100 ${50 + cWidth} L ${50 + cWidth} ${50 + cWidth} L ${50 + cWidth} 100 L ${50 - cWidth} 100 L ${50 - cWidth} ${50 + cWidth} L 0 ${50 + cWidth} L 0 ${50 - cWidth} L ${50 - cWidth} ${50 - cWidth} Z`;
                break;
            case 'shield':
                const sCurv = Math.max(30, Math.min(85, modY));
                pathD = `M 0 0 L 100 0 L 100 ${sCurv} C 100 85, 50 100, 50 100 C 50 100, 0 85, 0 ${sCurv} Z`;
                break;
            case 'pill':
                const pCorner = Math.max(5, Math.min(50, modX));
                pathD = `M ${pCorner} 0 L ${100 - pCorner} 0 A ${pCorner} 50 0 0 1 ${100 - pCorner} 100 L ${pCorner} 100 A ${pCorner} 50 0 0 1 ${pCorner} 0 Z`;
                break;
            case 'speech_bubble':
                const bubbleTail = Math.max(15, Math.min(85, modX));
                pathD = `M 0 0 L 100 0 L 100 70 L ${bubbleTail + 15} 70 L ${bubbleTail} 100 L ${bubbleTail - 10} 70 L 0 70 Z`;
                break;
            case 'trapezoid':
                const tInset = Math.max(5, Math.min(45, modX));
                pathD = `M ${tInset} 0 L ${100 - tInset} 0 L 100 100 L 0 100 Z`;
                break;
            case 'teardrop':
                const dropPeak = Math.max(0, Math.min(40, modY));
                pathD = `M 50 ${dropPeak} C 80 40, 100 60, 100 75 C 100 90, 78 100, 50 100 C 22 100, 0 90, 0 75 C 0 60, 20 40, 50 ${dropPeak} Z`;
                break;
            case 'badge':
                const bNotch = Math.max(60, Math.min(90, modY));
                pathD = `M 0 0 L 100 0 L 100 100 L 50 ${bNotch} L 0 100 Z`;
                break;
            case 'lightning':
                const boltSkew = Math.max(20, Math.min(70, modX));
                pathD = `M ${boltSkew} 0 L 10 55 L 45 55 L 35 100 L 90 45 L 55 45 Z`;
                break;
            case 'cloud':
                const cSize = Math.max(10, Math.min(40, modX));
                pathD = `M 20 70 C ${cSize/2} 70 0 60 0 45 C 0 32 10 22 25 20 C 30 8 45 0 60 0 C 75 0 90 10 95 25 C 105 28 110 40 105 52 C 100 65 90 70 75 70 Z`;
                break;
            case 'sun':
                const sunRayR = Math.max(15, Math.min(45, modX));
                pathD = this.computeStarPath(16, 50, sunRayR);
                break;

            // Hollow Border Frames (Inner Cutout evenodd with Dynamic modX Thickness)
            case 'border_classic':
                const cMargin = Math.max(2, Math.min(25, Math.round(modX * 0.25)));
                pathD = `M 0 0 L 100 0 L 100 100 L 0 100 Z M ${cMargin} ${cMargin} L ${cMargin} ${100 - cMargin} L ${100 - cMargin} ${100 - cMargin} L ${100 - cMargin} ${cMargin} Z`;
                isHollowFrame = true;
                break;
            case 'border_rounded':
                const rMargin = Math.max(2, Math.min(25, Math.round(modX * 0.25)));
                pathD = `M 10 0 L 90 0 A 10 10 0 0 1 100 10 L 100 90 A 10 10 0 0 1 90 100 L 10 100 A 10 10 0 0 1 0 90 L 0 10 A 10 10 0 0 1 10 0 Z M ${rMargin + 5} ${rMargin} L ${100 - rMargin - 5} ${rMargin} A 5 5 0 0 1 ${100 - rMargin} ${rMargin + 5} L ${100 - rMargin} ${100 - rMargin - 5} A 5 5 0 0 1 ${100 - rMargin - 5} ${100 - rMargin} L ${rMargin + 5} ${100 - rMargin} A 5 5 0 0 1 ${rMargin} ${100 - rMargin - 5} L ${rMargin} ${rMargin + 5} A 5 5 0 0 1 ${rMargin + 5} ${rMargin} Z`;
                isHollowFrame = true;
                break;
            case 'border_dual':
                const dThick = Math.max(2, Math.min(15, Math.round(modX * 0.15)));
                pathD = `M 0 0 L 100 0 L 100 100 L 0 100 Z M ${dThick} ${dThick} L ${dThick} ${100 - dThick} L ${100 - dThick} ${100 - dThick} L ${100 - dThick} ${dThick} Z M ${dThick * 2} ${dThick * 2} L ${100 - dThick * 2} ${dThick * 2} L ${100 - dThick * 2} ${100 - dThick * 2} L ${dThick * 2} ${100 - dThick * 2} Z M ${dThick * 3} ${dThick * 3} L ${dThick * 3} ${100 - dThick * 3} L ${100 - dThick * 3} ${100 - dThick * 3} L ${100 - dThick * 3} ${dThick * 3} Z`;
                isHollowFrame = true;
                break;
            case 'border_brackets':
                const bLen = Math.max(10, Math.min(45, Math.round(modX * 0.45)));
                pathD = `M 0 0 L ${bLen} 0 L ${bLen} 5 L 5 5 L 5 ${bLen} L 0 ${bLen} Z M ${100 - bLen} 0 L 100 0 L 100 ${bLen} L 95 ${bLen} L 95 5 L ${100 - bLen} 5 Z M 0 ${100 - bLen} L 5 ${100 - bLen} L 5 95 L ${bLen} 95 L ${bLen} 100 L 0 100 Z M 95 ${100 - bLen} L 100 ${100 - bLen} L 100 100 L ${100 - bLen} 100 L ${100 - bLen} 95 L 95 95 Z`;
                isHollowFrame = true;
                break;
            case 'border_notch':
                const nCut = Math.max(5, Math.min(35, Math.round(modX * 0.35)));
                pathD = `M ${nCut} 0 L ${100 - nCut} 0 L 100 ${nCut} L 100 ${100 - nCut} L ${100 - nCut} 100 L ${nCut} 100 L 0 ${100 - nCut} L 0 ${nCut} Z M ${nCut + 3} 6 L 6 ${nCut + 3} L 6 ${100 - nCut - 3} L ${nCut + 3} 94 L ${100 - nCut - 3} 94 L 94 ${100 - nCut - 3} L 94 ${nCut + 3} L ${100 - nCut - 3} 6 Z`;
                isHollowFrame = true;
                break;
            case 'border_thick_thin':
                const ttMargin = Math.max(3, Math.min(20, Math.round(modX * 0.2)));
                pathD = `M 0 0 L 100 0 L 100 100 L 0 100 Z M ${ttMargin} ${ttMargin} L ${ttMargin} ${100 - ttMargin} L ${100 - ttMargin} ${100 - ttMargin} L ${100 - ttMargin} ${ttMargin} Z M ${ttMargin + 4} ${ttMargin + 4} L ${100 - ttMargin - 4} ${ttMargin + 4} L ${100 - ttMargin - 4} ${100 - ttMargin - 4} L ${ttMargin + 4} ${100 - ttMargin - 4} Z M ${ttMargin + 6} ${ttMargin + 6} L ${ttMargin + 6} ${100 - ttMargin - 6} L ${100 - ttMargin - 6} ${100 - ttMargin - 6} L ${100 - ttMargin - 6} ${ttMargin + 6} Z`;
                isHollowFrame = true;
                break;
            default:
                pathD = 'M 0 0 L 100 0 L 100 100 L 0 100 Z';
        }

        // Check Fill Type (Solid, Linear Gradient, Radial Gradient, Texture Pattern)
        let svgFillAttr = elem.style.backgroundColor || '#3b82f6';

        if (elem.style.fillType === 'texture' && elem.style.textureUrl) {
            const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
            const patId = `pat_${elem.id}`;
            const pattern = document.createElementNS('http://www.w3.org/2000/svg', 'pattern');
            pattern.setAttribute('id', patId);
            pattern.setAttribute('patternUnits', 'userSpaceOnUse');
            pattern.setAttribute('width', '100');
            pattern.setAttribute('height', '100');
            pattern.innerHTML = `<image href="${elem.style.textureUrl}" width="100" height="100" preserveAspectRatio="none" />`;
            defs.appendChild(pattern);
            svg.appendChild(defs);
            svgFillAttr = `url(#${patId})`;
        } else if (elem.style.fillType === 'gradient_linear' || elem.style.fillType === 'gradient_radial') {
            const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
            const gradId = `grad_${elem.id}`;
            const startColor = this.applyColorOpacity(elem.style.gradientColorStart || elem.style.backgroundColor || '#3b82f6', elem.style.gradientStartOpacity ?? 1);
            const endColor = this.applyColorOpacity(elem.style.gradientColorEnd || '#9333ea', elem.style.gradientEndOpacity ?? 1);

            if (elem.style.fillType === 'gradient_linear') {
                const angle = elem.style.gradientAngle || 90;
                const rad = (angle - 90) * Math.PI / 180;
                const x1 = Math.round(50 + 50 * Math.cos(rad - Math.PI));
                const y1 = Math.round(50 + 50 * Math.sin(rad - Math.PI));
                const x2 = Math.round(50 + 50 * Math.cos(rad));
                const y2 = Math.round(50 + 50 * Math.sin(rad));

                const grad = document.createElementNS('http://www.w3.org/2000/svg', 'linearGradient');
                grad.setAttribute('id', gradId);
                grad.setAttribute('x1', `${x1}%`);
                grad.setAttribute('y1', `${y1}%`);
                grad.setAttribute('x2', `${x2}%`);
                grad.setAttribute('y2', `${y2}%`);
                grad.innerHTML = `<stop offset="0%" stop-color="${startColor}" /><stop offset="100%" stop-color="${endColor}" />`;
                defs.appendChild(grad);
            } else {
                const grad = document.createElementNS('http://www.w3.org/2000/svg', 'radialGradient');
                grad.setAttribute('id', gradId);
                grad.setAttribute('cx', '50%');
                grad.setAttribute('cy', '50%');
                grad.setAttribute('r', '50%');
                grad.innerHTML = `<stop offset="0%" stop-color="${startColor}" /><stop offset="100%" stop-color="${endColor}" />`;
                defs.appendChild(grad);
            }

            svg.appendChild(defs);
            svgFillAttr = `url(#${gradId})`;
        } else {
            svgFillAttr = this.applyColorOpacity(elem.style.backgroundColor || '#3b82f6', elem.style.gradientStartOpacity ?? 1);
        }

        const pathEl = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        pathEl.setAttribute('d', pathD);
        pathEl.setAttribute('fill', svgFillAttr);
        if (isHollowFrame) {
            pathEl.setAttribute('fill-rule', 'evenodd');
        }

        if (borderWidth > 0) {
            pathEl.setAttribute('stroke', borderColor);
            pathEl.setAttribute('stroke-width', `${borderWidth * 0.5}`);
            if (borderStyle === 'dashed') pathEl.setAttribute('stroke-dasharray', '4 2');
            else if (borderStyle === 'dotted') pathEl.setAttribute('stroke-dasharray', '2 2');
        }

        svg.appendChild(pathEl);
        containerNode.appendChild(svg);
    }

    /**
     * Compute Fill style (Solid / Linear Gradient / Radial Gradient / Texture)
     */
    computeFillStyle(style) {
        if (style.fillType === 'texture' && style.textureUrl) {
            return `url("${style.textureUrl}") center/cover no-repeat`;
        }
        if (style.fillType === 'gradient_linear') {
            const angle = style.gradientAngle || 90;
            const start = this.applyColorOpacity(style.gradientColorStart || style.backgroundColor || '#3b82f6', style.gradientStartOpacity ?? 1);
            const end = this.applyColorOpacity(style.gradientColorEnd || '#9333ea', style.gradientEndOpacity ?? 1);
            return `linear-gradient(${angle}deg, ${start}, ${end})`;
        }
        if (style.fillType === 'gradient_radial') {
            const start = this.applyColorOpacity(style.gradientColorStart || style.backgroundColor || '#3b82f6', style.gradientStartOpacity ?? 1);
            const end = this.applyColorOpacity(style.gradientColorEnd || '#9333ea', style.gradientEndOpacity ?? 1);
            return `radial-gradient(circle, ${start}, ${end})`;
        }
        return this.applyColorOpacity(style.backgroundColor || '#3b82f6', style.gradientStartOpacity ?? 1);
    }

    applyColorOpacity(colorHex, opacity = 1) {
        if (!colorHex || opacity >= 1) return colorHex;
        if (colorHex.startsWith('rgba')) return colorHex;
        if (colorHex.startsWith('#')) {
            let hex = colorHex.slice(1);
            if (hex.length === 3) hex = hex.split('').map(c => c + c).join('');
            const r = parseInt(hex.substring(0, 2), 16);
            const g = parseInt(hex.substring(2, 4), 16);
            const b = parseInt(hex.substring(4, 6), 16);
            return `rgba(${r}, ${g}, ${b}, ${opacity})`;
        }
        return colorHex;
    }

    computeStarPath(points, outerR, innerR) {
        let path = '';
        const cx = 50, cy = 50;
        const angle = Math.PI / points;
        for (let i = 0; i < 2 * points; i++) {
            const r = i % 2 === 0 ? outerR : innerR;
            const currAngle = i * angle - Math.PI / 2;
            const x = cx + r * Math.cos(currAngle);
            const y = cy + r * Math.sin(currAngle);
            path += (i === 0 ? 'M ' : 'L ') + `${x} ${y} `;
        }
        return path + 'Z';
    }

    renderLineContent(containerNode, elem) {
        containerNode.style.backgroundColor = elem.style.backgroundColor || '#cbd5e1';
    }

    renderIconContent(containerNode, elem) {
        const iconName = elem.content?.iconName || 'user';
        const color = elem.style.color || '#2563eb';
        const bg = elem.style.backgroundColor && elem.style.backgroundColor !== color ? elem.style.backgroundColor : 'transparent';
        const rPx = elem.style.borderRadius || 0;

        containerNode.style.display = 'flex';
        containerNode.style.alignItems = 'center';
        containerNode.style.justifyContent = 'center';
        containerNode.style.backgroundColor = bg;
        containerNode.style.borderRadius = `${rPx}px`;

        if (elem.style.borderWidth) {
            containerNode.style.border = `${elem.style.borderWidth}px ${elem.style.borderStyle || 'solid'} ${elem.style.borderColor || '#000000'}`;
        } else {
            containerNode.style.border = 'none';
        }

        containerNode.innerHTML = `<i data-lucide="${iconName}" class="pointer-events-none select-none" style="color: ${color}; width: 80%; height: 80%;"></i>`;
        setTimeout(() => {
            if (window.lucide) {
                window.lucide.createIcons({ props: { scope: containerNode } });
            }
        }, 10);
    }

    /**
     * Render Selection Box & Handles Overlay + Yellow Modifier Point Handle
     */
    renderSelectionHandles(selectedIds = []) {
        if (!this.selectionOverlayEl) return;
        this.selectionOverlayEl.innerHTML = '';

        // Update floating contextual toolbar
        if (typeof floatingToolbar !== 'undefined') {
            floatingToolbar.update(selectedIds);
        }

        // Update sticky live preview in properties panel
        this.renderLivePreview(selectedIds && selectedIds.length === 1 ? selectedIds[0] : null);

        if (!selectedIds || selectedIds.length === 0) return;

        selectedIds.forEach(id => {
            const elem = state.document.elementsMap[id];
            if (!elem) return;

            const box = document.createElement('div');
            box.className = 'selection-box';
            box.dataset.elementId = elem.id;

            const leftPx = elem.x * MM_TO_PX;
            const topPx = elem.y * MM_TO_PX;
            const widthPx = elem.width * MM_TO_PX;
            const heightPx = elem.height * MM_TO_PX;

            box.style.left = `${leftPx}px`;
            box.style.top = `${topPx}px`;
            box.style.width = `${widthPx}px`;
            box.style.height = `${heightPx}px`;
            box.style.transform = `rotate(${elem.rotation || 0}deg)`;
            box.style.zIndex = (elem.zIndex || 10) + 100; // Always render selection handles ABOVE selected element

            if (elem.locked) {
                box.style.borderColor = '#e11d48';
                this.selectionOverlayEl.appendChild(box);
                return;
            }

            const handles = ['nw', 'ne', 'sw', 'se', 'n', 's', 'e', 'w'];
            handles.forEach(h => {
                const handleEl = document.createElement('div');
                handleEl.className = `selection-handle ${h}`;
                handleEl.dataset.handle = h;
                handleEl.dataset.elementId = elem.id;
                box.appendChild(handleEl);
            });

            // Rotation handle stem and knob
            const rotationStem = document.createElement('div');
            rotationStem.className = 'rotation-stem';
            box.appendChild(rotationStem);

            const rotationHandle = document.createElement('div');
            rotationHandle.className = 'rotation-handle';
            rotationHandle.dataset.handle = 'rotate';
            rotationHandle.dataset.elementId = elem.id;
            rotationHandle.innerHTML = '<i data-lucide="rotate-cw" class="w-3 h-3 text-blue-600 pointer-events-none"></i>';
            box.appendChild(rotationHandle);

            // Render Yellow Modifier Point Handle for ALL geometric shapes AND profile image masks
            if (elem.type === 'image' || elem.type === 'shape') {
                const modHandle = document.createElement('div');
                modHandle.className = 'modifier-handle';
                modHandle.dataset.handle = 'modifier';
                modHandle.dataset.elementId = elem.id;
                
                const modX = (elem.modifierPoint?.x ?? 50) * (widthPx / 100);
                const modY = (elem.modifierPoint?.y ?? 50) * (heightPx / 100);
                
                modHandle.style.left = `${modX - 7}px`;
                modHandle.style.top = `${modY - 7}px`;
                box.appendChild(modHandle);
            }

            this.selectionOverlayEl.appendChild(box);
        });

        if (window.lucide) {
            window.lucide.createIcons({ props: { scope: this.selectionOverlayEl } });
        }
    }

    onStateChange(event) {
        if (!event || event.type === 'document:load' || event.type === 'undo' || event.type === 'redo' || event.type === 'element:add' || event.type === 'element:delete' || event.type === 'element:reorder') {
            this.renderFullPage();
        } else if (event.type === 'element:update' && event.elementId) {
            const elem = state.document.elementsMap[event.elementId];
            if (elem) {
                const existingNode = document.getElementById(`node-${elem.id}`);
                if (existingNode) {
                    if (elem.hidden) {
                        existingNode.remove();
                    } else if (state.isDragging || state.isResizing || state.isRotating) {
                        existingNode.style.left = `${elem.x * MM_TO_PX}px`;
                        existingNode.style.top = `${elem.y * MM_TO_PX}px`;
                        existingNode.style.width = `${elem.width * MM_TO_PX}px`;
                        existingNode.style.height = `${elem.height * MM_TO_PX}px`;
                        existingNode.style.transform = `rotate(${elem.rotation || 0}deg)`;
                        existingNode.style.opacity = `${elem.opacity ?? 1}`;
                    } else {
                        const newNode = this.createElementDOMNode(elem);
                        existingNode.replaceWith(newNode);
                    }
                } else if (!elem.hidden) {
                    this.renderFullPage();
                }
            }
            this.renderSelectionHandles(Array.from(state.selectedElementIds));
        }
    }
    /**
     * Render a live mini-preview of the selected element into the
     * sticky preview header at the top of the Properties panel.
     * Uses getBoundingClientRect() on the actual DOM node to account for
     * rotation — the preview always shows the full rotated element, scaled to fit.
     */
    renderLivePreview(elemId) {
        const previewEl = document.getElementById('prop-preview-canvas');
        const previewTypeEl = document.getElementById('prop-preview-type');
        if (!previewEl) return;

        previewEl.innerHTML = '';

        if (!elemId) {
            if (previewTypeEl) previewTypeEl.textContent = '';
            const placeholder = document.createElement('div');
            placeholder.style.cssText = 'display:flex;align-items:center;justify-content:center;width:100%;height:100%;';
            placeholder.innerHTML = '<span style="font-size:10px;color:#94a3b8;">پەڕەی CV</span>';
            previewEl.appendChild(placeholder);
            return;
        }

        const elem = state.document.elementsMap[elemId];
        if (!elem) return;

        // Update element type badge
        if (previewTypeEl) {
            const typeLabels = { text: 'Text', heading: 'Heading', image: 'Image', shape: 'Shape', line: 'Line', icon: 'Icon' };
            previewTypeEl.textContent = typeLabels[elem.type] || elem.type;
        }

        const sourceNode = document.getElementById(`node-${elemId}`);
        if (!sourceNode) return;

        // Determine available preview space (with inner padding)
        const PADDING = 12;
        const availW  = (previewEl.clientWidth  || 240) - PADDING * 2;
        const availH  = (previewEl.clientHeight || 120) - PADDING * 2;

        // Clone the actual node — keeps all rendered styles
        const clone = sourceNode.cloneNode(true);
        clone.removeAttribute('id');

        // The clone needs to be absolutely positioned at 0,0 inside its wrapper
        const elemWpx = elem.width  * MM_TO_PX;
        const elemHpx = elem.height * MM_TO_PX;
        const rotation = (elem.rotation || 0) * Math.PI / 180;
        const rotatedW = Math.abs(elemWpx * Math.cos(rotation)) + Math.abs(elemHpx * Math.sin(rotation));
        const rotatedH = Math.abs(elemWpx * Math.sin(rotation)) + Math.abs(elemHpx * Math.cos(rotation));
        clone.style.position = 'absolute';
        clone.style.left = '0';
        clone.style.top  = '0';
        clone.style.width  = `${elemWpx}px`;
        clone.style.height = `${elemHpx}px`;
        clone.style.pointerEvents = 'none';
        // Keep the element's original rotation so the preview is faithful
        clone.style.transform = `rotate(${elem.rotation || 0}deg)`;
        clone.style.transformOrigin = 'center center';

        // The wrapper accommodates the un-rotated element size and lets CSS rotation
        // extend into the outer container (overflow: visible).
        // Scale is computed from the rotated bounding box dimensions vs available space.
        const scaleX = availW / rotatedW;
        const scaleY = availH / rotatedH;
        const scale  = Math.min(scaleX, scaleY, 1);

        const wrapper = document.createElement('div');
        wrapper.style.cssText = `
            position: relative;
            width: ${elemWpx}px;
            height: ${elemHpx}px;
            transform: scale(${scale});
            transform-origin: center center;
            flex-shrink: 0;
        `;
        wrapper.appendChild(clone);

        // Centerer — flex-centers the scaled wrapper inside the preview box
        const centerer = document.createElement('div');
        centerer.style.cssText = `
            display: flex;
            align-items: center;
            justify-content: center;
            width: 100%;
            height: 100%;
            overflow: hidden;
        `;
        centerer.appendChild(wrapper);
        previewEl.appendChild(centerer);
    }
}

const renderer = new CanvasRenderer();
const canvasRenderer = renderer;
