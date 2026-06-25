import React, { useState, useEffect, useRef } from 'react';
import { X, Sparkles, Download, Printer, Eye, Layers, ShieldCheck, CheckCircle2, AlertTriangle } from 'lucide-react';

interface CardPreRendererModalProps {
  isOpen: boolean;
  onClose: () => void;
  personDetails: any;
  selectedTemplate: 'badge' | 'permit';
  cardTheme: 'corporate' | 'minimalist' | 'secure' | 'standard';
  selectedClearances: string[];
  safetyInstruction: string;
  emergencyPhone: string;
  wearIDNotice: string;
  frontBgImage: string;
  backBgImage: string;
  overlayOnImages: boolean;
}

export default function CardPreRendererModal({
  isOpen,
  onClose,
  personDetails,
  selectedTemplate,
  cardTheme,
  selectedClearances,
  safetyInstruction,
  emergencyPhone,
  wearIDNotice,
  frontBgImage,
  backBgImage,
  overlayOnImages,
}: CardPreRendererModalProps) {
  const [selectedSide, setSelectedSide] = useState<'front' | 'back'>('front');
  const [isImagesLoading, setIsImagesLoading] = useState(true);
  const [renderTrigger, setRenderTrigger] = useState(0);
  
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  
  // Keep cached images in a ref to avoid reloading them constantly
  const cachedImages = useRef<{ [key: string]: HTMLImageElement }>({});

  useEffect(() => {
    if (!isOpen || !personDetails) return;

    let active = true;
    setIsImagesLoading(true);

    const urlsToLoad: { key: string; url: string }[] = [];
    if (personDetails.photoUrl) {
      urlsToLoad.push({ key: 'photo', url: personDetails.photoUrl });
    }
    if (selectedTemplate === 'badge' && overlayOnImages) {
      if (frontBgImage && frontBgImage !== '/front.png') urlsToLoad.push({ key: 'frontBg', url: frontBgImage });
      if (backBgImage && backBgImage !== '/back.png') urlsToLoad.push({ key: 'backBg', url: backBgImage });
    }

    const loadPromises = urlsToLoad.map(({ key, url }) => {
      return new Promise<void>((resolve) => {
        // Check cache first
        if (cachedImages.current[url] && cachedImages.current[url].complete) {
          resolve();
          return;
        }

        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
          cachedImages.current[url] = img;
          resolve();
        };
        img.onerror = () => {
          console.error(`Failed to load image in pre-renderer: ${url}`);
          // Resolve anyway to let the renderer degrade gracefully with fallback color
          resolve();
        };
        img.src = url;
      });
    });

    Promise.all(loadPromises).then(() => {
      if (active) {
        setIsImagesLoading(false);
        // Force re-render once images are fully loaded
        setRenderTrigger(prev => prev + 1);
      }
    });

    return () => {
      active = false;
    };
  }, [isOpen, personDetails, selectedTemplate, frontBgImage, backBgImage, overlayOnImages]);

  // Main canvas rendering function
  useEffect(() => {
    if (!isOpen || !personDetails || isImagesLoading) return;
    
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Reset canvas dimensions exactly to 1006x640 (300 DPI layout standard)
    canvas.width = 1006;
    canvas.height = 640;

    // Clear canvas
    ctx.clearRect(0, 0, 1006, 640);

    // Helpers
    const drawRoundedRect = (
      c: CanvasRenderingContext2D,
      x: number,
      y: number,
      width: number,
      height: number,
      radius: number,
      fillColor?: string,
      strokeColor?: string,
      strokeWidth?: number
    ) => {
      c.beginPath();
      c.moveTo(x + radius, y);
      c.lineTo(x + width - radius, y);
      c.quadraticCurveTo(x + width, y, x + width, y + radius);
      c.lineTo(x + width, y + height - radius);
      c.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
      c.lineTo(x + radius, y + height);
      c.quadraticCurveTo(x, y + height, x, y + height - radius);
      c.lineTo(x, y + radius);
      c.quadraticCurveTo(x, y, x + radius, y);
      c.closePath();

      if (fillColor) {
        c.fillStyle = fillColor;
        c.fill();
      }
      if (strokeColor && strokeWidth) {
        c.strokeStyle = strokeColor;
        c.lineWidth = strokeWidth;
        c.stroke();
      }
    };

    const wrapText = (
      c: CanvasRenderingContext2D,
      text: string,
      x: number,
      y: number,
      maxWidth: number,
      lineHeight: number
    ) => {
      const words = text.split(' ');
      let line = '';
      let currentY = y;

      for (let n = 0; n < words.length; n++) {
        const testLine = line + words[n] + ' ';
        const metrics = c.measureText(testLine);
        const testWidth = metrics.width;
        if (testWidth > maxWidth && n > 0) {
          c.fillText(line, x, currentY);
          line = words[n] + ' ';
          currentY += lineHeight;
        } else {
          line = testLine;
        }
      }
      c.fillText(line, x, currentY);
      return currentY + lineHeight;
    };

    const drawLygendIcon = (c: CanvasRenderingContext2D, x: number, y: number, size: number) => {
      // Draw emblem hexagon
      const half = size / 2;
      const points = [
        { x: x + size * 0.24, y: y + size * 0.18 },
        { x: x + size * 0.74, y: y + size * 0.18 },
        { x: x + size * 0.90, y: y + size * 0.50 },
        { x: x + size * 0.74, y: y + size * 0.82 },
        { x: x + size * 0.24, y: y + size * 0.82 },
      ];

      c.save();
      c.beginPath();
      c.moveTo(points[0].x, points[0].y);
      for (let i = 1; i < points.length; i++) {
        c.lineTo(points[i].x, points[i].y);
      }
      c.closePath();
      c.fillStyle = '#FABE15'; // Gold Yellow
      c.fill();

      // Mask Gaps: draw radiating fine white/transparent lines from approximate center (0.28, 0.50)
      const centerX = x + size * 0.28;
      const centerY = y + size * 0.50;
      
      c.strokeStyle = '#FFFFFF';
      c.lineWidth = size * 0.05;
      c.lineCap = 'round';

      const rayEnds = [
        { x: x + size * 0.08, y: y + size * 0.50 },
        { x: x + size * 0.22, y: y + size * 0.18 },
        { x: x + size * 0.44, y: y + size * 0.18 },
        { x: x + size * 0.70, y: y + size * 0.18 },
        { x: x + size * 0.90, y: y + size * 0.50 },
        { x: x + size * 0.70, y: y + size * 0.82 },
        { x: x + size * 0.44, y: y + size * 0.82 },
        { x: x + size * 0.22, y: y + size * 0.82 },
      ];

      rayEnds.forEach(end => {
        c.beginPath();
        c.moveTo(centerX, centerY);
        c.lineTo(end.x, end.y);
        c.stroke();
      });

      c.restore();
    };

    const drawBarcode = (c: CanvasRenderingContext2D, text: string, x: number, y: number, width: number, height: number, color = 'black') => {
      c.save();
      c.fillStyle = color;
      
      // Hash string into numeric sizes to draw high-fidelity bars
      const totalBars = 32;
      const barWidthUnit = width / (totalBars * 2.5);
      
      let currentX = x + (width - (totalBars * 2.2 * barWidthUnit)) / 2;

      for (let i = 0; i < totalBars; i++) {
        const code = text.charCodeAt(i % text.length);
        const barW = ((code % 3) + 1) * barWidthUnit;
        const spacing = ((code % 2) + 1) * barWidthUnit;
        
        c.fillRect(currentX, y, barW, height);
        currentX += barW + spacing;
      }
      c.restore();
    };

    // Clip standard ID badge size
    ctx.save();
    drawRoundedRect(ctx, 0, 0, 1006, 640, 48);
    ctx.clip();

    if (selectedTemplate === 'badge') {
      const isFront = selectedSide === 'front';
      const bgImg = isFront 
        ? (frontBgImage !== '/front.png' ? cachedImages.current[frontBgImage] : undefined)
        : (backBgImage !== '/back.png' ? cachedImages.current[backBgImage] : undefined);

      // Draw background
      if (overlayOnImages && bgImg) {
        ctx.drawImage(bgImg, 0, 0, 1006, 640);
      } else {
        // Theme solid/gradient fill
        if (cardTheme === 'standard') {
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, 1006, 640);
          
          // Subtle guilloche lines in background
          ctx.strokeStyle = '#F3F4F6';
          ctx.lineWidth = 4;
          for (let i = 0; i < 5; i++) {
            ctx.beginPath();
            ctx.arc(500, 320, 200 + i * 80, 0, Math.PI * 2);
            ctx.stroke();
          }
        } else if (cardTheme === 'corporate') {
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, 1006, 640);
          
          // Double black border
          drawRoundedRect(ctx, 16, 16, 1006 - 32, 640 - 32, 36, undefined, '#000000', 12);
          drawRoundedRect(ctx, 36, 36, 1006 - 72, 640 - 72, 24, undefined, '#000000', 3);
        } else if (cardTheme === 'minimalist') {
          ctx.fillStyle = '#FAFAFA';
          ctx.fillRect(0, 0, 1006, 640);
          // Sleek light border
          drawRoundedRect(ctx, 24, 24, 1006 - 48, 640 - 48, 32, undefined, '#E5E5E5', 2);
        } else if (cardTheme === 'secure') {
          // Onyx Gold Theme Gradient
          const gradient = ctx.createLinearGradient(0, 0, 1006, 640);
          gradient.addColorStop(0, '#111111');
          gradient.addColorStop(0.5, '#1e1e1e');
          gradient.addColorStop(1, '#0c0c0c');
          ctx.fillStyle = gradient;
          ctx.fillRect(0, 0, 1006, 640);

          // Gold fine outer lines
          drawRoundedRect(ctx, 24, 24, 1006 - 48, 640 - 48, 32, undefined, '#FABE15', 3);
          drawRoundedRect(ctx, 36, 36, 1006 - 72, 640 - 72, 24, undefined, 'rgba(250, 190, 21, 0.25)', 1);
        }
      }

      // Render Front Side Details
      if (isFront) {
        // Draw Lygend Logo Text & emblem
        let logoTextColor = 'black';
        if (cardTheme === 'secure') logoTextColor = '#FABE15';
        
        drawLygendIcon(ctx, 48, 48, 72);
        
        ctx.fillStyle = logoTextColor;
        ctx.font = 'italic 900 38px "Inter", sans-serif';
        ctx.fillText('LYGEND -MSGP', 140, 96);

        // Render ID block top right in crimson red (or gold for secure)
        ctx.font = '900 34px "JetBrains Mono", monospace';
        ctx.fillStyle = cardTheme === 'secure' ? '#FABE15' : '#E50012';
        ctx.textAlign = 'right';
        ctx.fillText(personDetails.id, 958, 96);
        ctx.textAlign = 'left'; // reset

        // Draw employee photo
        const photoX = 48;
        const photoY = 144;
        const photoW = 410;
        const photoH = 448;

        ctx.save();
        drawRoundedRect(ctx, photoX, photoY, photoW, photoH, 24, '#F3F4F6');
        ctx.clip();
        
        const photoImg = cachedImages.current[personDetails.photoUrl];
        if (photoImg) {
          ctx.drawImage(photoImg, photoX, photoY, photoW, photoH);
        } else {
          // Placeholder silhouette
          ctx.fillStyle = '#E5E7EB';
          ctx.fillRect(photoX, photoY, photoW, photoH);
          ctx.fillStyle = '#9CA3AF';
          ctx.font = 'bold 32px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('NO PORTRAIT', photoX + photoW / 2, photoY + photoH / 2);
          ctx.textAlign = 'left';
        }
        ctx.restore();

        // Draw photo border
        if (cardTheme === 'secure') {
          drawRoundedRect(ctx, photoX, photoY, photoW, photoH, 24, undefined, '#FABE15', 4);
        } else if (cardTheme === 'corporate') {
          drawRoundedRect(ctx, photoX, photoY, photoW, photoH, 24, undefined, '#000000', 6);
        } else {
          drawRoundedRect(ctx, photoX, photoY, photoW, photoH, 24, undefined, '#E5E7EB', 2);
        }

        // Draw Employee Info block on the right
        const infoX = 500;
        let labelColor = '#6B7280';
        let valueColor = '#000000';
        if (cardTheme === 'secure') {
          labelColor = '#A3A3A3';
          valueColor = '#FFFFFF';
        }

        // Job Title
        ctx.fillStyle = labelColor;
        ctx.font = '900 16px "JetBrains Mono", monospace';
        ctx.fillText('JOB TITLE', infoX, 210);
        
        ctx.fillStyle = valueColor;
        ctx.font = '900 32px "Inter", sans-serif';
        ctx.fillText((personDetails.jobTitle || 'N/A').toUpperCase(), infoX, 255);

        // Employee Name
        ctx.fillStyle = labelColor;
        ctx.font = '900 16px "JetBrains Mono", monospace';
        ctx.fillText('EMPLOYEE NAME', infoX, 335);

        ctx.fillStyle = cardTheme === 'secure' ? '#FABE15' : valueColor;
        ctx.font = '900 48px "Inter", sans-serif';
        ctx.fillText(personDetails.name.toUpperCase(), infoX, 395);

        // Department
        ctx.fillStyle = labelColor;
        ctx.font = '900 16px "JetBrains Mono", monospace';
        ctx.fillText('DEPARTMENT', infoX, 475);

        ctx.fillStyle = valueColor;
        ctx.font = '700 28px "Inter", sans-serif';
        ctx.fillText((personDetails.department || 'N/A').toUpperCase(), infoX, 515);

      } else {
        // Render Back Side Details
        drawLygendIcon(ctx, 48, 48, 64);
        
        ctx.fillStyle = cardTheme === 'secure' ? '#FABE15' : 'black';
        ctx.font = 'italic 900 32px "Inter", sans-serif';
        ctx.fillText('LYGEND -MSGP', 130, 92);

        ctx.fillStyle = '#6B7280';
        ctx.font = '900 14px "JetBrains Mono", monospace';
        ctx.textAlign = 'right';
        ctx.fillText('ADMINISTRATIVE PERIMETER UNIT', 958, 92);
        ctx.textAlign = 'left'; // reset

        // Safety Instructions Header
        ctx.fillStyle = cardTheme === 'secure' ? '#FABE15' : '#111111';
        ctx.font = '900 18px "Inter", sans-serif';
        ctx.fillText('⚠️ CAMP SAFETY & HEALTH CODE', 48, 175);

        // Safety lines wrapper
        ctx.fillStyle = cardTheme === 'secure' ? '#E5E5E5' : '#222222';
        ctx.font = '600 21px/1.6 "Inter", sans-serif';
        wrapText(ctx, safetyInstruction, 48, 220, 910, 32);

        // Hotline Container Box
        const boxY = 360;
        const boxH = 140;
        
        if (cardTheme === 'secure') {
          drawRoundedRect(ctx, 48, boxY, 910, boxH, 16, 'rgba(250, 190, 21, 0.08)', '#FABE15', 2);
        } else {
          drawRoundedRect(ctx, 48, boxY, 910, boxH, 16, '#F9FAFB', '#E5E7EB', 2);
        }

        // Draw inside Hotline Box
        ctx.fillStyle = '#6B7280';
        ctx.font = '900 14px "JetBrains Mono", monospace';
        ctx.fillText('OFFICIAL SITE EMERGENCY HOTLINE', 80, boxY + 45);
        ctx.fillText('CARD DIRECTIVE NOTICE', 600, boxY + 45);

        ctx.fillStyle = cardTheme === 'secure' ? '#FABE15' : '#E50012';
        ctx.font = '900 34px "JetBrains Mono", monospace';
        ctx.fillText(emergencyPhone, 80, boxY + 95);

        ctx.fillStyle = cardTheme === 'secure' ? '#FFFFFF' : '#111111';
        ctx.font = '900 24px "Inter", sans-serif';
        ctx.fillText(wearIDNotice.toUpperCase(), 600, boxY + 95);

        // Barcode block
        drawBarcode(ctx, personDetails.id, 303, 530, 400, 45, cardTheme === 'secure' ? '#FABE15' : 'black');

        ctx.fillStyle = '#6B7280';
        ctx.font = 'bold 12px "Inter", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('Return directly to Security Control Room if found. Void if altered.', 503, 605);
        ctx.textAlign = 'left';
      }
    } else {
      // RENDERING HIGH-SECURITY OFFICIAL PERMIT PAGE
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, 1006, 640);

      // Watermark Security pattern in background
      ctx.save();
      ctx.translate(503, 320);
      ctx.rotate(15 * Math.PI / 180);
      ctx.fillStyle = 'rgba(0,0,0,0.015)';
      ctx.font = '900 96px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('LYGEND -MSGP SECURITY', 0, 0);
      ctx.restore();

      // Top Header stripes
      ctx.fillStyle = '#0F172A'; // Slate 900
      ctx.fillRect(0, 0, 503, 16);
      ctx.fillStyle = '#F59E0B'; // Amber 500
      ctx.fillRect(503, 0, 503, 16);

      // Header LygendIcon
      drawLygendIcon(ctx, 48, 40, 56);

      ctx.fillStyle = '#0F172A';
      ctx.font = '900 20px "Inter", sans-serif';
      ctx.fillText('LYGEND -MSGP INDUSTRIAL CO.', 124, 68);
      ctx.fillStyle = '#D97706';
      ctx.font = '900 13px "JetBrains Mono", monospace';
      ctx.fillText('GATE & CAMP CONVEX MOVEMENT PERMIT', 124, 90);

      // Document Reference badge top right
      ctx.fillStyle = '#0F172A';
      drawRoundedRect(ctx, 680, 40, 278, 56, 8, '#0F172A');
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '900 12px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('DOCUMENT REFERENCE', 819, 58);
      ctx.fillStyle = '#F59E0B';
      ctx.font = '900 14px "JetBrains Mono", monospace';
      ctx.fillText(`GP-${personDetails.id}-#${personDetails.issueCounter}`, 819, 82);
      ctx.textAlign = 'left'; // reset

      // Validity Warning Banner
      const isExpired = (() => {
        const now = new Date('2026-06-22T00:00:00');
        const expDate = personDetails.gatePassExpiryDate;
        if (expDate && expDate !== 'N/A') {
          try {
            return new Date(expDate + 'T00:00:00') < now;
          } catch {
            return false;
          }
        }
        return false;
      })();

      const bannerY = 115;
      if (isExpired) {
        drawRoundedRect(ctx, 48, bannerY, 910, 54, 12, '#FEF2F2', '#FECACA', 2);
        ctx.fillStyle = '#DC2626';
        ctx.font = '900 14px "Inter", sans-serif';
        ctx.fillText('⚠️ PERMIT STATUS: CRITICAL DOCUMENT EXPIRED', 80, bannerY + 32);
      } else {
        drawRoundedRect(ctx, 48, bannerY, 910, 54, 12, '#ECFDF5', '#A7F3D0', 2);
        ctx.fillStyle = '#059669';
        ctx.font = '900 14px "Inter", sans-serif';
        ctx.fillText('🟢 PERMIT STATUS: VERIFIED ACTIVE & COMPLIANT', 80, bannerY + 32);
      }

      // Left Column Photo
      const photoX = 48;
      const photoY = 190;
      const photoW = 210;
      const photoH = 240;

      ctx.save();
      drawRoundedRect(ctx, photoX, photoY, photoW, photoH, 16, '#F9FAFB', '#D1D5DB', 3);
      ctx.clip();
      const photoImg = cachedImages.current[personDetails.photoUrl];
      if (photoImg) {
        ctx.drawImage(photoImg, photoX, photoY, photoW, photoH);
      } else {
        ctx.fillStyle = '#E5E7EB';
        ctx.fillRect(photoX, photoY, photoW, photoH);
      }
      ctx.restore();

      // Portrait Tag below Photo
      drawRoundedRect(ctx, photoX + 20, photoY + photoH - 24, photoW - 40, 32, 8, '#FEF3C7', '#FDE68A', 2);
      ctx.fillStyle = '#B45309';
      ctx.font = '900 11px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('AUTHORIZED PHOTO', photoX + photoW / 2, photoY + photoH - 4);
      ctx.textAlign = 'left';

      // Profile Registry Table (Middle block)
      const tableX = 282;
      const tableY = 190;
      const tableW = 676;
      const tableH = 240;

      drawRoundedRect(ctx, tableX, tableY, tableW, tableH, 16, '#FFFFFF', '#E5E7EB', 2);
      
      // Header row
      drawRoundedRect(ctx, tableX, tableY, tableW, 36, 16, '#F9FAFB');
      // Cover bottom radius of header
      ctx.fillStyle = '#F9FAFB';
      ctx.fillRect(tableX, tableY + 16, tableW, 20);
      ctx.fillStyle = '#6B7280';
      ctx.font = '900 11px "JetBrains Mono", monospace';
      ctx.fillText('REGISTRY CATEGORY', tableX + 24, tableY + 24);
      ctx.fillText('CREDENTIAL VALUE DETAILS', tableX + 224, tableY + 24);

      // Horizontal lines and entries
      const rows = [
        { label: 'Full Name', val: personDetails.name.toUpperCase(), boldVal: true },
        { label: 'UID Number', val: personDetails.id, isMono: true, color: '#1D4ED8' },
        { label: 'Position', val: (personDetails.jobTitle || 'N/A').toUpperCase() },
        { label: 'Department', val: (personDetails.department || 'N/A').toUpperCase() },
        { label: 'Organization', val: (personDetails.companyName || 'N/A').toUpperCase(), boldVal: true, color: '#1E3A8A' },
      ];

      rows.forEach((row, idx) => {
        const rowY = tableY + 36 + idx * 40;
        ctx.strokeStyle = '#E5E7EB';
        ctx.beginPath();
        ctx.moveTo(tableX, rowY);
        ctx.lineTo(tableX + tableW, rowY);
        ctx.stroke();

        ctx.fillStyle = '#6B7280';
        ctx.font = '900 11px "JetBrains Mono", monospace';
        ctx.fillText(row.label, tableX + 24, rowY + 25);

        ctx.fillStyle = row.color || '#111111';
        ctx.font = row.isMono ? '900 13px "JetBrains Mono", monospace' : (row.boldVal ? '900 13px sans-serif' : '600 13px sans-serif');
        ctx.fillText(row.val, tableX + 224, rowY + 25);
      });

      // Clearance Options (Bottom rows)
      const clearY = 445;
      ctx.fillStyle = '#0F172A';
      ctx.font = '900 12px "JetBrains Mono", monospace';
      ctx.fillText('⚠️ AUTHORIZED CAMP TRANSIT CLEARANCES', 48, clearY + 14);

      ctx.strokeStyle = '#E5E7EB';
      ctx.beginPath();
      ctx.moveTo(48, clearY + 22);
      ctx.lineTo(958, clearY + 22);
      ctx.stroke();

      const options = ['Camp', 'Dining Hall', 'Workshops', 'Fuel Station', 'Accommodation', 'GSS'];
      options.forEach((opt, idx) => {
        const isGranted = selectedClearances.includes(opt);
        const col = idx % 6;
        const oX = 48 + col * 152;
        const oY = clearY + 32;

        if (isGranted) {
          drawRoundedRect(ctx, oX, oY, 142, 44, 8, '#ECFDF5', '#A7F3D0', 1);
          ctx.fillStyle = '#059669';
          ctx.font = '900 10px sans-serif';
          ctx.fillText('🟢 GRANTED', oX + 12, oY + 32);
        } else {
          drawRoundedRect(ctx, oX, oY, 142, 44, 8, '#F9FAFB', '#F3F4F6', 1);
          ctx.fillStyle = '#9CA3AF';
          ctx.font = '700 10px sans-serif';
          ctx.fillText('🔴 LOCKED', oX + 12, oY + 32);
        }

        ctx.fillStyle = '#111111';
        ctx.font = '900 11px "Inter", sans-serif';
        ctx.fillText(opt.toUpperCase(), oX + 12, oY + 18);
      });

      // Expiry & Stamp area at bottom
      const footerY = 510;
      
      // Approved circular stamp on the left-bottom
      ctx.save();
      const stampX = 140;
      const stampY = 565;
      ctx.translate(stampX, stampY);
      ctx.rotate(12 * Math.PI / 180);

      ctx.strokeStyle = 'rgba(239, 68, 68, 0.85)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, 0, 48, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = '#EF4444';
      ctx.font = '900 9px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('LYGEND -MSGP', 0, -18);
      
      ctx.font = '900 13px "Inter", sans-serif';
      ctx.fillText('APPROVED', 0, 4);

      ctx.font = '900 8px "Inter", sans-serif';
      ctx.fillStyle = '#D97706';
      ctx.fillText('HSE CAMP OFFICE', 0, 18);
      
      ctx.fillStyle = '#EF4444';
      ctx.font = '900 7px "JetBrains Mono", monospace';
      ctx.fillText('DEPT SIGN-OFF', 0, 30);
      ctx.restore();

      // Details block (Registry status & Gate Expire date)
      ctx.fillStyle = '#6B7280';
      ctx.font = '900 10px "JetBrains Mono", monospace';
      ctx.fillText('REGISTRATION STATUS', 282, footerY + 24);
      ctx.fillStyle = '#111111';
      ctx.font = '900 15px sans-serif';
      ctx.fillText(personDetails.status.toUpperCase(), 282, footerY + 48);

      ctx.fillStyle = '#6B7280';
      ctx.font = '900 10px "JetBrains Mono", monospace';
      ctx.fillText('GATE EXPIRE DATE', 482, footerY + 24);
      ctx.fillStyle = '#D97706';
      ctx.font = '900 15px "JetBrains Mono", monospace';
      ctx.fillText(personDetails.gatePassExpiryDate, 482, footerY + 48);

      // Signatures on bottom-right
      const sigX = 720;
      ctx.fillStyle = '#6B7280';
      ctx.font = '900 9px "JetBrains Mono", monospace';
      ctx.fillText('HSE OPERATIONS', sigX, footerY + 20);
      ctx.fillText('CORPORATE SECURITY', sigX + 130, footerY + 20);

      ctx.strokeStyle = '#D1D5DB';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(sigX, footerY + 44);
      ctx.lineTo(sigX + 110, footerY + 44);
      ctx.moveTo(sigX + 130, footerY + 44);
      ctx.lineTo(sigX + 240, footerY + 44);
      ctx.stroke();

      ctx.fillStyle = '#1F2937';
      ctx.font = 'italic bold 15px Georgia, serif';
      ctx.fillText('Wei Lin', sigX + 12, footerY + 38);
      
      ctx.font = '900 11px "JetBrains Mono", monospace';
      ctx.fillText('GATES ONLY', sigX + 136, footerY + 38);

      ctx.fillStyle = '#9CA3AF';
      ctx.font = '600 9px sans-serif';
      ctx.fillText('Lin Wei, HSE Manager', sigX, footerY + 56);
      ctx.fillText('Alpha Desk Guards', sigX + 130, footerY + 56);
    }

    ctx.restore(); // restore clipping
  }, [
    isOpen,
    personDetails,
    selectedTemplate,
    selectedSide,
    cardTheme,
    selectedClearances,
    safetyInstruction,
    emergencyPhone,
    wearIDNotice,
    frontBgImage,
    backBgImage,
    overlayOnImages,
    isImagesLoading,
    renderTrigger
  ]);

  if (!isOpen) return null;

  // Handle high-res file download
  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const dataUrl = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    const fileName = selectedTemplate === 'badge' 
      ? `LYGEND_ID_${selectedSide.toUpperCase()}_${personDetails.id}.png`
      : `LYGEND_PERMIT_${personDetails.id}.png`;

    link.download = fileName;
    link.href = dataUrl;
    link.click();
  };

  // Handle native high-res canvas printing
  const handlePrint = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const dataUrl = canvas.toDataURL('image/png');
    
    // Open clean blank printable window
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert('Pop-up blocked. Please permit pop-ups to print high-resolution cards.');
      return;
    }

    printWindow.document.write(`
      <html>
        <head>
          <title>Pre-rendered Card: ${personDetails.id}</title>
          <style>
            body {
              margin: 0;
              display: flex;
              align-items: center;
              justify-content: center;
              height: 100vh;
              background-color: #ffffff;
            }
            img {
              max-width: 100%;
              max-height: 100%;
              object-fit: contain;
              width: 1006px;
              height: 640px;
            }
            @page {
              size: auto;
              margin: 0;
            }
            @media print {
              body {
                background: none;
              }
              img {
                width: 1006px;
                height: 640px;
              }
            }
          </style>
        </head>
        <body>
          <img src="${dataUrl}" onload="window.print(); window.close();" />
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  return (
    <div className="fixed inset-0 bg-neutral-900/80 backdrop-blur-xs flex items-center justify-center z-50 p-4 overflow-y-auto animate-in fade-in-50 duration-200">
      <div className="bg-white rounded-3xl shadow-2xl border border-neutral-200 max-w-4xl w-full my-auto flex flex-col max-h-[92vh] overflow-hidden">
        
        {/* Header */}
        <div className="px-6 py-4 bg-neutral-50 border-b border-neutral-150 flex justify-between items-center flex-shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 bg-amber-500/10 border border-amber-500/20 rounded-xl flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-amber-500" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-neutral-900 tracking-tight flex items-center gap-2">
                HD 1006x640 Canvas Pre-Renderer Bureau
              </h3>
              <p className="text-[10px] text-neutral-400 font-medium">
                High-definition pixel-perfect layout verification (300 DPI compliance check)
              </p>
            </div>
          </div>
          <button 
            type="button" 
            onClick={onClose}
            className="text-neutral-400 hover:text-neutral-600 hover:bg-neutral-100 p-2 rounded-xl transition-all cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Workspace */}
        <div className="p-6 bg-neutral-105 overflow-y-auto flex-1 flex flex-col items-center justify-center gap-6">
          
          {/* Double-sided Toggles (Only for badge templates) */}
          {selectedTemplate === 'badge' && (
            <div className="bg-neutral-200/80 p-1 rounded-2xl flex items-center shadow-4xs shrink-0 select-none">
              <button
                type="button"
                onClick={() => setSelectedSide('front')}
                className={`px-4 py-2 text-xs font-black tracking-wider uppercase rounded-xl transition-all flex items-center gap-2 cursor-pointer border-0 ${
                  selectedSide === 'front'
                    ? 'bg-neutral-900 text-white shadow-sm'
                    : 'text-neutral-600 hover:text-neutral-900 bg-transparent'
                }`}
              >
                <Eye className="w-4 h-4" />
                Front Card Design
              </button>
              <button
                type="button"
                onClick={() => setSelectedSide('back')}
                className={`px-4 py-2 text-xs font-black tracking-wider uppercase rounded-xl transition-all flex items-center gap-2 cursor-pointer border-0 ${
                  selectedSide === 'back'
                    ? 'bg-neutral-900 text-white shadow-sm'
                    : 'text-neutral-600 hover:text-neutral-900 bg-transparent'
                }`}
              >
                <Layers className="w-4 h-4" />
                Back Code & Safety
              </button>
            </div>
          )}

          {/* Canvas Wrapper */}
          <div className="relative bg-white p-3 rounded-3xl border border-neutral-200/80 shadow-md max-w-full flex items-center justify-center">
            
            {isImagesLoading && (
              <div className="absolute inset-0 bg-white/90 backdrop-blur-xs rounded-3xl flex flex-col items-center justify-center gap-3 z-10 select-none">
                <div className="w-8 h-8 border-3 border-amber-500 border-t-transparent rounded-full animate-spin" />
                <p className="text-xs text-neutral-500 font-bold font-mono uppercase tracking-wider">
                  Loading high-res vectors & imagery...
                </p>
              </div>
            )}

            {/* The Actual Canvas Element: Sized exactly at 1006x640 backing store, scaled down with CSS for perfect viewport rendering */}
            <canvas 
              ref={canvasRef} 
              className="w-full max-w-[680px] h-auto border border-neutral-300 shadow-inner bg-neutral-50 rounded-2xl"
              style={{ aspectRatio: '1006/640' }}
            />
          </div>

          {/* Info bar */}
          <div className="w-full max-w-[680px] bg-amber-500/5 border border-amber-500/15 rounded-2xl p-4 flex items-start gap-3 text-left">
            <ShieldCheck className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
            <div className="space-y-1">
              <span className="text-[11px] font-black text-amber-800 uppercase tracking-wide block">
                Official 1006x640 Print Specs Active
              </span>
              <p className="text-[10px] text-neutral-500 leading-relaxed">
                This canvas utilizes high-density sub-pixel rendering. Downloading or sending this card to print outputs a pristine 1006x640 PNG image, ensuring a crisp 300 DPI print quality that is compatible with high-security Fargo, Zebra, and Evolis badge printers.
              </p>
            </div>
          </div>

        </div>

        {/* Footer controls */}
        <div className="px-6 py-4 bg-neutral-50 border-t border-neutral-150 flex justify-between items-center flex-shrink-0">
          <div className="flex items-center gap-1.5 text-[10px] font-mono text-neutral-500">
            <span className="font-bold uppercase">Dimensions:</span>
            <span className="bg-neutral-200 px-2 py-0.5 rounded font-black text-neutral-700">1006 x 640 PX</span>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-neutral-200 bg-white hover:bg-neutral-50 rounded-xl text-neutral-600 font-bold text-xs transition-colors cursor-pointer"
            >
              Close Bureau
            </button>
            <button
              type="button"
              onClick={handleDownload}
              className="px-4 py-2 bg-neutral-900 hover:bg-neutral-800 text-white rounded-xl font-bold text-xs flex items-center gap-1.5 shadow-2xs cursor-pointer transition-colors"
            >
              <Download className="w-4 h-4 text-amber-500" />
              Download High-Res (PNG)
            </button>
            <button
              type="button"
              onClick={handlePrint}
              className="px-5 py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-xl font-extrabold text-xs flex items-center gap-1.5 shadow-2xs cursor-pointer transition-colors"
            >
              <Printer className="w-4 h-4 text-white" />
              Direct High-Res Print
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
