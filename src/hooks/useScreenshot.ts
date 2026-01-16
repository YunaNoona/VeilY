import React, { useCallback } from "react";
import html2canvas from "html2canvas";
import { toast } from "sonner";
import { jsPDF } from "jspdf";
import { toSvg } from "html-to-image";

export const useScreenshot = (ref: React.RefObject<HTMLElement>) => {
    const downloadScreenshot = useCallback(async (fileNamePrefix: string = 'screenshot') => {
        if (!ref.current) return;

        try {
            const canvas = await html2canvas(ref.current, {
                backgroundColor: null,
                scale: 2,
                useCORS: true,
            });

            const link = document.createElement('a');
            link.download = `${fileNamePrefix}-${Date.now()}.png`;
            link.href = canvas.toDataURL('image/png');
            link.click();
            toast.success("Screenshot downloaded!");
        } catch (error) {
            console.error("Screenshot failed:", error);
            toast.error("Failed to download screenshot");
        }
    }, [ref]);

    const downloadPDF = useCallback(async (fileNamePrefix: string = 'mockup') => {
        if (!ref.current) return;

        try {
            const canvas = await html2canvas(ref.current, {
                scale: 2,
                useCORS: true,
            });
            const imgData = canvas.toDataURL('image/png');
            const pdf = new jsPDF({
                orientation: canvas.width > canvas.height ? 'l' : 'p',
                unit: 'px',
                format: [canvas.width, canvas.height]
            });
            pdf.addImage(imgData, 'PNG', 0, 0, canvas.width, canvas.height);
            pdf.save(`${fileNamePrefix}-${Date.now()}.pdf`);
            toast.success("PDF downloaded!");
        } catch (error) {
            console.error("PDF failed:", error);
            toast.error("Failed to download PDF");
        }
    }, [ref]);

    const downloadSVG = useCallback(async (fileNamePrefix: string = 'mockup') => {
        if (!ref.current) return;

        try {
            const dataUrl = await toSvg(ref.current, { backgroundColor: null });
            const link = document.createElement('a');
            link.download = `${fileNamePrefix}-${Date.now()}.svg`;
            link.href = dataUrl;
            link.click();
            toast.success("SVG downloaded!");
        } catch (error) {
            console.error("SVG failed:", error);
            toast.error("Failed to download SVG");
        }
    }, [ref]);

    const copyScreenshot = useCallback(async () => {
        if (!ref.current) return;

        try {
            const canvas = await html2canvas(ref.current, {
                backgroundColor: null,
                scale: 2,
                useCORS: true,
            });

            canvas.toBlob(async (blob) => {
                if (blob) {
                    await navigator.clipboard.write([
                        new ClipboardItem({ 'image/png': blob })
                    ]);
                    toast.success("Screenshot copied to clipboard!");
                }
            });
        } catch (error) {
            console.error("Copy failed:", error);
            toast.error("Failed to copy screenshot");
        }
    }, [ref]);

    return { downloadScreenshot, downloadPDF, downloadSVG, copyScreenshot };
};
