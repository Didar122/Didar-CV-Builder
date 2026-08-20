/**
 * export/pdf.js
 * Clean Vector PDF Exporter: Strips browser print headers/footers (file URL, date, time, page numbers).
 */
class PDFExporter {
    mount() {
        const modal = document.getElementById('export-modal');
        const exportHeaderBtn = document.getElementById('btn-export-pdf');
        const confirmBtn = document.getElementById('btn-confirm-export');
        const closeBtns = document.querySelectorAll('.modal-close');

        if (exportHeaderBtn && modal) {
            exportHeaderBtn.addEventListener('click', () => {
                const check = ExportValidator.validateDocument();
                if (!check.valid) {
                    alert(check.errors.join('\n'));
                    return;
                }
                modal.classList.remove('hidden');
            });
        }

        closeBtns.forEach(btn => {
            btn?.addEventListener('click', () => modal.classList.add('hidden'));
        });

        if (confirmBtn) {
            confirmBtn.addEventListener('click', () => {
                const exportType = document.querySelector('input[name="export-type"]:checked')?.value || 'pdf';
                modal.classList.add('hidden');
                
                if (window.lucide) window.lucide.createIcons();

                if (exportType === 'pdf') {
                    this.exportCleanVectorPDF();
                } else if (exportType === 'png') {
                    this.exportAsPNG();
                }
            });
        }
    }

    /**
     * Export Clean Vector PDF without browser headers/footers (Issue #23)
     */
    exportCleanVectorPDF() {
        console.log('[PDFExporter] Generating Clean Vector PDF...');

        const docTitle = state.document.metadata.title || 'Didar_CV';
        const originalDocTitle = document.title;
        document.title = `${docTitle}`;

        // Inject dynamic style tag to guarantee zero print headers/footers
        const printStyle = document.createElement('style');
        printStyle.id = 'temp-pdf-print-style';
        const pageSize = state.document.settings.pageSize || 'A4';
        const orientation = state.document.settings.orientation || 'portrait';
        const widthMm = state.document.settings.width || 210;
        const heightMm = state.document.settings.height || 297;

        printStyle.innerHTML = `
            @page {
                size: ${pageSize} ${orientation};
                margin: 0mm !important;
            }
            @media print {
                * {
                    -webkit-print-color-adjust: exact !important;
                    print-color-adjust: exact !important;
                    color-adjust: exact !important;
                }
                html, body {
                    margin: 0 !important;
                    padding: 0 !important;
                    background: #ffffff !important;
                    width: 100% !important;
                    height: 100% !important;
                    overflow: visible !important;
                }
                header, aside, .floating-toolbar, #settings-modal, #export-modal, #guides-overlay, #selection-overlay {
                    display: none !important;
                }
                main, #canvas-viewport, #canvas-stage {
                    display: block !important;
                    position: static !important;
                    margin: 0 !important;
                    padding: 0 !important;
                    border: none !important;
                    background: transparent !important;
                    transform: none !important;
                    width: 100% !important;
                    height: 100% !important;
                    overflow: visible !important;
                }
                #document-page {
                    position: absolute !important;
                    left: 0 !important;
                    top: 0 !important;
                    width: ${widthMm}mm !important;
                    height: ${heightMm}mm !important;
                    margin: 0 !important;
                    padding: 0 !important;
                    box-shadow: none !important;
                    transform: none !important;
                    page-break-after: always;
                }
            }
        `;
        document.head.appendChild(printStyle);

        // Trigger native print stream
        window.print();

        // Cleanup
        document.title = originalDocTitle;
        setTimeout(() => printStyle.remove(), 1000);
    }

    async ensureHtml2Canvas() {
        if (window.html2canvas) return window.html2canvas;
        return new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = 'https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js';
            script.onload = () => resolve(window.html2canvas);
            script.onerror = () => reject(new Error('Network offline or script blocked'));
            document.head.appendChild(script);
        });
    }

    exportAsPNG() {
        console.log('[PDFExporter] Exporting pixel-perfect 300DPI PNG image via embedded html2canvas...');
        state.clearSelection();

        setTimeout(async () => {
            try {
                const pageEl = document.getElementById('cv-page-container') || document.querySelector('.cv-page');
                if (!pageEl) {
                    alert('پەڕەی سیڤی نەدۆزرایەوە.');
                    return;
                }

                if (window.lucide) window.lucide.createIcons();

                const h2c = window.html2canvas;
                if (!h2c) {
                    alert('سیستەمی هەناردەکردنی وێنە دەستنەکەوت.');
                    return;
                }

                // Create an unscaled off-screen clone container at 1:1 scale (794px x 1123px) to prevent zoom transform distortion
                const containerWrapper = document.createElement('div');
                containerWrapper.style.position = 'fixed';
                containerWrapper.style.left = '-9999px';
                containerWrapper.style.top = '0';
                containerWrapper.style.width = '794px';
                containerWrapper.style.height = '1123px';
                containerWrapper.style.zIndex = '-9999';
                containerWrapper.style.overflow = 'hidden';
                containerWrapper.style.transform = 'none';

                const clone = pageEl.cloneNode(true);
                clone.style.transform = 'none';
                clone.style.margin = '0';
                clone.style.position = 'relative';
                clone.style.left = '0';
                clone.style.top = '0';
                clone.style.width = '794px';
                clone.style.height = '1123px';

                // Remove selection & interaction handles from clone
                clone.querySelectorAll('.selection-handle, .rotation-handle, .selection-border, #selection-overlay').forEach(n => n.remove());

                // Convert ALL <img> elements in clone to inline Base64 data URLs to 100% guarantee no canvas tainting
                const images = Array.from(clone.querySelectorAll('img'));
                await Promise.all(images.map(async img => {
                    const rawSrc = img.getAttribute('src') || img.src || '';
                    if (!rawSrc || rawSrc.startsWith('data:')) return;

                    const filename = rawSrc.split('/').pop().split('?')[0].split('#')[0];

                    // 1. Check window.DIDAR_ASSETS
                    if (window.DIDAR_ASSETS) {
                        const assetKey = Object.keys(window.DIDAR_ASSETS).find(k => 
                            k === rawSrc || 
                            k.endsWith('/' + filename) || 
                            k.endsWith(filename) || 
                            k === filename
                        );
                        if (assetKey && window.DIDAR_ASSETS[assetKey]) {
                            img.src = window.DIDAR_ASSETS[assetKey];
                            img.setAttribute('src', window.DIDAR_ASSETS[assetKey]);
                            return;
                        }
                    }

                    // 2. Fetch & FileReader conversion fallback
                    try {
                        const res = await fetch(rawSrc);
                        if (res.ok) {
                            const blob = await res.blob();
                            const dataUrl = await new Promise(resolve => {
                                const reader = new FileReader();
                                reader.onloadend = () => resolve(reader.result);
                                reader.onerror = () => resolve(null);
                                reader.readAsDataURL(blob);
                            });
                            if (dataUrl) {
                                img.src = dataUrl;
                                img.setAttribute('src', dataUrl);
                            }
                        }
                    } catch (_) {}
                }));

                // Fine-tune font baseline vertical position offset inside clone to center text perfectly inside shape boxes
                clone.querySelectorAll('.cv-text-content').forEach(tn => {
                    tn.style.lineHeight = '1.15';
                    tn.style.position = 'relative';
                    tn.style.top = '-10px';
                });

                containerWrapper.appendChild(clone);
                document.body.appendChild(containerWrapper);

                if (window.lucide) window.lucide.createIcons({ props: { scope: clone } });

                const canvas = await h2c(clone, {
                    scale: 3, // 300 DPI high resolution
                    width: 794,
                    height: 1123,
                    useCORS: true,
                    allowTaint: false,
                    foreignObjectRendering: false,
                    backgroundColor: '#ffffff',
                    logging: false
                });

                document.body.removeChild(containerWrapper);

                const pngUrl = canvas.toDataURL('image/png');
                this.triggerDownload(pngUrl);
                console.log('[PDFExporter] Pixel-perfect 300DPI PNG export completed successfully via unscaled clone.');
            } catch (err) {
                console.error('[PDFExporter] html2canvas PNG export error:', err);
                alert(`کێشەیەک ڕوویدا لە کاتی هەناردەکردنی وێنەکەدا: ${err.message || err}`);
            }
        }, 100);
    }

    triggerDownload(dataUrl) {
        const a = document.createElement('a');
        a.download = `${state.document.metadata.title || 'Didar_CV'}.png`;
        a.href = dataUrl;
        document.body.appendChild(a);
        a.click();
        a.remove();
    }
}

const pdfExporter = new PDFExporter();
