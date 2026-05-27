import { useEffect, useRef } from 'react';

interface WeeklyChartProps {
  weeklyXp: { [dateStr: string]: number };
}

export default function WeeklyChart({ weeklyXp }: WeeklyChartProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Get past 7 days
    const daysOfWeek = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    // We want to align current day with correct dates
    const currentDate = new Date();
    const last7Days: Date[] = [];
    
    // Build array of past 7 days ending with today
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(currentDate.getDate() - i);
      last7Days.push(d);
    }

    // Format dates to YYYY-MM-DD
    const dateFormattedStrings = last7Days.map(d => {
      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    });

    const xpValues = dateFormattedStrings.map(dStr => weeklyXp[dStr] || 0);
    const maxVal = Math.max(...xpValues, 50); // Minimum scale height is 50 XP

    // Handle high DPI displays
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    const width = rect.width;
    const height = rect.height;

    // Clear canvas
    ctx.clearRect(0, 0, width, height);

    // Padding inside
    const paddingLeft = 10;
    const paddingRight = 10;
    const paddingTop = 15;
    const paddingBottom = 20;

    const chartWidth = width - paddingLeft - paddingRight;
    const chartHeight = height - paddingTop - paddingBottom;
    const colCount = 7;
    const colWidth = 24;
    const gap = (chartWidth - (colWidth * colCount)) / (colCount - 1);

    // Draw horizontal grid line (subtle)
    ctx.strokeStyle = '#1E2D45';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(paddingLeft, paddingTop + chartHeight / 2);
    ctx.lineTo(width - paddingRight, paddingTop + chartHeight / 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Draw bars
    last7Days.forEach((day, index) => {
      const xp = xpValues[index];
      const barRatio = xp / maxVal;
      const barHeight = barRatio * chartHeight;
      const x = paddingLeft + index * (colWidth + gap);
      const y = paddingTop + chartHeight - barHeight;

      // Color selection
      const isToday = day.toDateString() === currentDate.toDateString();
      if (xp > 0) {
        // Gradient for active bars
        const grad = ctx.createLinearGradient(x, y, x, y + barHeight);
        if (isToday) {
          grad.addColorStop(0, '#E8521A'); // Burnt orange for today
          grad.addColorStop(1, '#D4A840');
        } else {
          grad.addColorStop(0, '#D4A840'); // Gold for studied days
          grad.addColorStop(1, '#1E2D45');
        }
        ctx.fillStyle = grad;
      } else {
        ctx.fillStyle = '#111C2E'; // Empty grey-blue blocks
      }

      // Draw rounded bar
      ctx.beginPath();
      // Draw a rectangle with rounded top corners
      const radius = 4;
      if (barHeight > radius) {
        ctx.roundRect(x, y, colWidth, barHeight, [radius, radius, 0, 0]);
      } else {
        ctx.roundRect(x, paddingTop + chartHeight - 4, colWidth, 4, [2, 2, 0, 0]);
      }
      ctx.fill();

      // Draw border for inactive bars
      if (xp === 0) {
        ctx.strokeStyle = '#1E2D45';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }

      // Draw text values above if active
      if (xp > 0) {
        ctx.fillStyle = '#FAF8F2';
        ctx.font = 'bold 9px "DM Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`${xp} XP`, x + colWidth / 2, y - 5);
      }

      // Draw Day label
      const dayNames = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
      // Javascript getDay is 0 (Sunday) to 6 (Saturday)
      const dayIndex = day.getDay();
      const labels = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
      const label = labels[dayIndex];

      ctx.fillStyle = isToday ? '#E8521A' : '#8A8A9A';
      ctx.font = isToday ? 'bold 10px "DM Sans", sans-serif' : '500 10px "DM Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(label, x + colWidth / 2, paddingTop + chartHeight + 14);
    });

  }, [weeklyXp]);

  return (
    <div className="w-full h-full flex flex-col items-center justify-center">
      <canvas 
        ref={canvasRef} 
        id="weeklyXPActivityCanvas"
        className="w-full h-full min-h-[120px]"
      />
    </div>
  );
}
