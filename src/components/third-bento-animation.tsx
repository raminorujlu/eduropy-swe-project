"use client";

import { colorWithOpacity, getRGBA } from "@/lib/utils";
import NumberFlow from "@number-flow/react";
import { motion, useInView } from "motion/react";
import { CSSProperties, useCallback, useEffect, useRef, useState } from "react";

interface LineChartProps {
  data: number[];
  height?: number;
  width?: number;
  color: string;
  shouldAnimate: boolean;
  startAnimationDelay?: number;
  onHover?: (value: number, index: number) => void;
  onHoverEnd?: () => void;
}

// Helper function to create smooth SVG path
function createSmoothPath(points: { x: number; y: number }[]): string {
  if (points.length < 2) return '';
  
  let path = `M ${points[0].x},${points[0].y}`;
  
  for (let i = 1; i < points.length; i++) {
    const current = points[i];
    const previous = points[i - 1];
    
    if (i === 1) {
      // First curve
      const next = points[i + 1] || current;
      const cp1x = previous.x + (current.x - previous.x) * 0.3;
      const cp1y = previous.y;
      const cp2x = current.x - (next.x - previous.x) * 0.1;
      const cp2y = current.y;
      path += ` C ${cp1x},${cp1y} ${cp2x},${cp2y} ${current.x},${current.y}`;
    } else if (i === points.length - 1) {
      // Last curve
      const cp1x = previous.x + (current.x - previous.x) * 0.7;
      const cp1y = previous.y;
      const cp2x = current.x;
      const cp2y = current.y;
      path += ` C ${cp1x},${cp1y} ${cp2x},${cp2y} ${current.x},${current.y}`;
    } else {
      // Middle curves
      const next = points[i + 1];
      const cp1x = previous.x + (current.x - previous.x) * 0.7;
      const cp1y = previous.y + (current.y - previous.y) * 0.3;
      const cp2x = current.x - (next.x - previous.x) * 0.1;
      const cp2y = current.y - (next.y - previous.y) * 0.1;
      path += ` C ${cp1x},${cp1y} ${cp2x},${cp2y} ${current.x},${current.y}`;
    }
  }
  
  return path;
}

export function LineChart({
  data,
  height = 200,
  width = 600,
  color,
  shouldAnimate,
  startAnimationDelay = 0,
  onHover,
  onHoverEnd,
}: LineChartProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [showPulse, setShowPulse] = useState(false);
  const [computedColor, setComputedColor] = useState(color);
  const [mounted, setMounted] = useState(false);
  const uniqueId = useRef<string>('');

  useEffect(() => {
    setMounted(true);
    if (!uniqueId.current) {
      uniqueId.current = Math.random().toString(36).substring(2, 11);
    }
  }, []);

  useEffect(() => {
    try {
      const parsed = getRGBA(color);
      setComputedColor(parsed);
    } catch {
      console.warn('Invalid color provided:', color);
      setComputedColor('rgb(59, 130, 246)'); // Fallback color
    }
  }, [color]);

  useEffect(() => {
    if (!shouldAnimate) {
      setShowPulse(false);
      return;
    }

    const timeoutId = setTimeout(() => {
      setShowPulse(true);
    }, (startAnimationDelay + 1.5) * 1000); // Delay pulse after line animation

    return () => clearTimeout(timeoutId);
  }, [shouldAnimate, startAnimationDelay]);

  const getColorWithOpacity = useCallback(
    (opacity: number) => {
      try {
        return colorWithOpacity(computedColor, Math.max(0, Math.min(1, opacity)));
      } catch {
        return `rgba(59, 130, 246, ${Math.max(0, Math.min(1, opacity))})`;
      }
    },
    [computedColor],
  );

  // Convert data points to coordinates with padding
  const maxValue = Math.max(...data);
  const minValue = Math.min(...data);
  const range = maxValue - minValue || 1; // Prevent division by zero
  const padding = 40; // Increased padding for better spacing

  const coordinates = data.map((value, index) => ({
    x: padding + (index / Math.max(data.length - 1, 1)) * (width - 2 * padding),
    y: padding + ((maxValue - value) / range) * (height - 2 * padding),
  }));

  const smoothPath = createSmoothPath(coordinates);
  const middleIndex = Math.floor(data.length / 2);
  const middlePoint = coordinates[middleIndex] || { x: width / 2, y: height / 2 };

  const handleMouseMove = useCallback((event: React.MouseEvent<SVGSVGElement>) => {
    if (!svgRef.current || coordinates.length === 0) return;

    const rect = svgRef.current.getBoundingClientRect();
    const x = event.clientX - rect.left;
    
    // Scale to SVG coordinates
    const svgX = (x / rect.width) * width;
    
    // Find closest data point
    const distances = coordinates.map((coord, index) => ({
      distance: Math.abs(coord.x - svgX),
      index,
    }));
    
    const closest = distances.reduce((prev, curr) => 
      prev.distance < curr.distance ? prev : curr
    );

    const threshold = Math.min(60, width / (coordinates.length * 0.8)); // Better threshold
    
    if (closest.distance < threshold) {
      setHoveredIndex(closest.index);
      onHover?.(data[closest.index], closest.index);
    } else {
      setHoveredIndex(null);
      onHoverEnd?.();
    }
  }, [coordinates, width, data, onHover, onHoverEnd]);

  const handleMouseLeave = useCallback(() => {
    setHoveredIndex(null);
    onHoverEnd?.();
  }, [onHoverEnd]);

  // Create unique IDs to avoid conflicts - use fallback for SSR
  const gradientId = `lineGradient-${mounted ? uniqueId.current : 'ssr'}`;
  const hoverGradientId = `hoverGradient-${mounted ? uniqueId.current : 'ssr'}`;
  const glowId = `glow-${mounted ? uniqueId.current : 'ssr'}`;
  const shadowId = `shadow-${mounted ? uniqueId.current : 'ssr'}`;
  return (
    <div className="relative w-full h-full">
      <svg
        ref={svgRef}
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className="cursor-crosshair overflow-visible"
        style={{ filter: 'drop-shadow(0 2px 8px rgba(0, 0, 0, 0.08))' }}
      >
        <defs>
          {/* Enhanced gradients */}
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={getColorWithOpacity(0.3)} />
            <stop offset="50%" stopColor={getColorWithOpacity(0.15)} />
            <stop offset="100%" stopColor={getColorWithOpacity(0.02)} />
          </linearGradient>
          
          <linearGradient id={hoverGradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={getColorWithOpacity(0.5)} />
            <stop offset="50%" stopColor={getColorWithOpacity(0.25)} />
            <stop offset="100%" stopColor={getColorWithOpacity(0.05)} />
          </linearGradient>

          {/* Enhanced glow effect */}
          <filter id={glowId}>
            <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
            <feMerge> 
              <feMergeNode in="coloredBlur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>

          {/* Shadow filter */}
          <filter id={shadowId}>
            <feDropShadow dx="0" dy="1" stdDeviation="2" floodOpacity="0.15"/>
          </filter>
        </defs>

        {/* Subtle grid lines */}
        <g opacity="0.06">
          {[...Array(4)].map((_, i) => (
            <line
              key={`grid-${i}`}
              x1={padding}
              y1={padding + (i * (height - 2 * padding)) / 3}
              x2={width - padding}
              y2={padding + (i * (height - 2 * padding)) / 3}
              stroke={computedColor}
              strokeWidth="0.5"
              strokeDasharray="3 6"
            />
          ))}
        </g>

        {/* Animated Area Fill */}
        <motion.path
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{
            opacity: shouldAnimate ? 1 : 0,
            scale: shouldAnimate ? 1 : 0.98,
          }}
          transition={{
            duration: 1.5,
            ease: [0.25, 0.1, 0.25, 1],
            delay: startAnimationDelay,
          }}
          d={`${smoothPath} L ${width - padding},${height - padding} L ${padding},${height - padding} Z`}
          fill={hoveredIndex !== null ? `url(#${hoverGradientId})` : `url(#${gradientId})`}
          className="transition-all duration-500 ease-out"
          filter={`url(#${shadowId})`}
        />

        {/* Animated Line */}
        <motion.path
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ 
            pathLength: shouldAnimate ? 1 : 0,
            opacity: shouldAnimate ? 1 : 0,
          }}
          transition={{
            duration: 2.5,
            ease: [0.25, 0.1, 0.25, 1],
            delay: startAnimationDelay + 0.3,
          }}
          d={smoothPath}
          stroke={computedColor}
          strokeWidth={hoveredIndex !== null ? "3" : "2.5"}
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
          filter={hoveredIndex !== null ? `url(#${glowId})` : "none"}
          className="transition-all duration-300 ease-out"
          style={{ vectorEffect: 'non-scaling-stroke' }}
        />

        {/* Data Points */}
        {coordinates.map((coord, index) => (
          <motion.g key={`point-${index}`}>
            {/* Point shadow */}
            <motion.circle
              cx={coord.x}
              cy={coord.y + 0.5}
              r={hoveredIndex === index ? "6" : "3"}
              fill="rgba(0, 0, 0, 0.08)"
              initial={{ scale: 0, opacity: 0 }}
              animate={{
                scale: shouldAnimate ? 1 : 0,
                opacity: shouldAnimate ? 1 : 0,
              }}
              transition={{
                delay: startAnimationDelay + 1 + (index * 0.08),
                duration: 0.5,
                ease: [0.34, 1.56, 0.64, 1],
              }}
            />
            
            {/* Main point */}
            <motion.circle
              cx={coord.x}
              cy={coord.y}
              r={hoveredIndex === index ? "5" : "3"}
              fill={hoveredIndex === index ? computedColor : "white"}
              stroke={computedColor}
              strokeWidth={hoveredIndex === index ? "2.5" : "2"}
              initial={{ scale: 0, opacity: 0 }}
              animate={{
                scale: shouldAnimate ? 1 : 0,
                opacity: shouldAnimate ? 1 : 0,
              }}
              transition={{
                delay: startAnimationDelay + 1 + (index * 0.08),
                duration: 0.5,
                ease: [0.34, 1.56, 0.64, 1],
              }}
              className="transition-all duration-200 cursor-pointer"
              filter={hoveredIndex === index ? `url(#${glowId})` : "none"}
            />
          </motion.g>
        ))}

        {/* Hover Line */}
        {hoveredIndex !== null && coordinates[hoveredIndex] && (
          <motion.line
            x1={coordinates[hoveredIndex].x}
            y1={padding}
            x2={coordinates[hoveredIndex].x}
            y2={height - padding}
            stroke={getColorWithOpacity(0.3)}
            strokeWidth="1.5"
            strokeDasharray="4 4"
            initial={{ opacity: 0, scaleY: 0 }}
            animate={{ opacity: 1, scaleY: 1 }}
            exit={{ opacity: 0, scaleY: 0 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            style={{ transformOrigin: 'center bottom' }}
          />
        )}

        {/* Center pulsing dot - only when not hovering */}
        {!hoveredIndex && shouldAnimate && (
          <motion.circle
            cx={middlePoint.x}
            cy={middlePoint.y}
            r="4"
            fill={computedColor}
            initial={{ scale: 0, opacity: 0 }}
            animate={{
              scale: 1,
              opacity: 1,
            }}
            transition={{
              delay: startAnimationDelay + 1.2,
              duration: 0.5,
              ease: [0.34, 1.56, 0.64, 1],
            }}
            filter={`url(#${glowId})`}
          />
        )}

        {/* Pulsing waves */}
        {showPulse && !hoveredIndex && (
          <>
            {[0, 1, 2].map((index) => (
              <motion.circle
                key={`pulse-${index}`}
                cx={middlePoint.x}
                cy={middlePoint.y}
                r="8"
                stroke={computedColor}
                strokeWidth="1.5"
                fill="none"
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{
                  scale: [0.5, 3],
                  opacity: [0.6, 0],
                }}
                transition={{
                  duration: 2.5,
                  repeat: Infinity,
                  delay: index * 0.6,
                  ease: [0.25, 0.1, 0.25, 1],
                  repeatDelay: 0.5,
                }}
              />
            ))}
          </>
        )}
      </svg>
    </div>
  );
}

export function NumberFlowCounter({
  toolTipValues,
  shouldAnimate,
  startAnimationDelay = 0,
  hoveredValue,
  hoveredIndex,
}: {
  toolTipValues: number[];
  shouldAnimate: boolean;
  startAnimationDelay?: number;
  hoveredValue?: number;
  hoveredIndex?: number;
}) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showCounter, setShowCounter] = useState(false);

  const displayValue = hoveredValue !== undefined ? hoveredValue : toolTipValues[currentIndex] || 0;
  const isHovered = hoveredValue !== undefined;

  useEffect(() => {
    if (!shouldAnimate) {
      setShowCounter(false);
      return;
    }

    const timeoutId = setTimeout(() => {
      setShowCounter(true);
    }, (startAnimationDelay + 0.8) * 1000);

    return () => clearTimeout(timeoutId);
  }, [shouldAnimate, startAnimationDelay]);

  useEffect(() => {
    if (!showCounter || isHovered || !toolTipValues || toolTipValues.length <= 1) return;

    const intervalId = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % toolTipValues.length);
    }, 3000); // Slower for better readability

    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [showCounter, toolTipValues, isHovered]);

  // Input validation - after hooks
  if (!toolTipValues || toolTipValues.length === 0) {
    return null;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: -15, scale: 0.95 }}
      animate={{ 
        opacity: showCounter ? 1 : 0,
        y: showCounter ? 0 : -15,
        scale: isHovered ? 1.05 : 1,
      }}
      transition={{ 
        duration: 0.4, 
        ease: [0.25, 0.1, 0.25, 1],
        scale: { duration: 0.2 }
      }}
      className={`absolute top-4 left-1/2 -translate-x-1/2 text-sm bg-gradient-to-br from-[#1E1F29] to-[#16171F] border ${
        isHovered 
          ? 'border-white/[0.15] shadow-lg shadow-black/25' 
          : 'border-white/[0.06] shadow-md shadow-black/15'
      } text-white px-4 py-2.5 rounded-lg min-w-[100px] flex items-center justify-center font-mono transition-all duration-200 backdrop-blur-sm`}
      style={{
        boxShadow: isHovered 
          ? '0px 1px 0px 0px rgba(255,255,255,0.2) inset, 0px 4px 12px 0px rgba(0,0,0,0.2)'
          : '0px 0.5px 0px 0px rgba(255,255,255,0.1) inset, 0px 2px 8px 0px rgba(0,0,0,0.1)'
      }}
    >
      <NumberFlow
        value={displayValue}
        className="font-mono text-white text-base"
        transformTiming={{
          duration: isHovered ? 200 : 500,
          easing: "ease-out",
        }}
        format={{
          useGrouping: true,
          minimumIntegerDigits: 1,
          maximumFractionDigits: 0,
        }}
      />
      {isHovered && hoveredIndex !== undefined && (
        <motion.span 
          initial={{ opacity: 0, x: -3 }}
          animate={{ opacity: 0.7, x: 0 }}
          exit={{ opacity: 0, x: -3 }}
          className="ml-1 text-xs"
        >
          #{hoveredIndex + 1}
        </motion.span>
      )}
    </motion.div>
  );
}
export function ThirdBentoAnimation({
  data,
  toolTipValues,
  color = "var(--secondary)",
  startAnimationDelay = 0,
  once = false,
}: {
  data: number[];
  toolTipValues: number[];
  color?: string;
  startAnimationDelay?: number;
  once?: boolean;
}) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once, margin: "-50px" });
  const [shouldAnimate, setShouldAnimate] = useState(false);
  const [computedColor, setComputedColor] = useState(color);
  const [hoveredValue, setHoveredValue] = useState<number | undefined>();
  const [hoveredIndex, setHoveredIndex] = useState<number | undefined>();

  useEffect(() => {
    try {
      const parsed = getRGBA(color);
      setComputedColor(parsed);
    } catch {
      console.warn('Invalid color provided:', color);
      setComputedColor('rgb(59, 130, 246)');
    }
  }, [color]);

  useEffect(() => {
    if (isInView) {
      setShouldAnimate(true);
    } else if (!once) {
      setShouldAnimate(false);
    }
  }, [isInView, once]);

  const handleHover = useCallback((value: number, index: number) => {
    setHoveredValue(value);
    setHoveredIndex(index);
  }, []);

  const handleHoverEnd = useCallback(() => {
    setHoveredValue(undefined);
    setHoveredIndex(undefined);
  }, []);

  // Input validation - after all hooks
  if (!data || !toolTipValues || data.length === 0 || toolTipValues.length === 0) {
    return (
      <div className="relative flex size-full items-center justify-center h-[350px] overflow-hidden">
        <div className="text-gray-500 text-center">
          <p className="text-sm">No data available</p>
          <p className="text-xs mt-1 opacity-70">Please provide valid data arrays</p>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={ref}
      className="relative flex size-full items-center justify-center h-[350px] pt-16 pb-8 overflow-hidden bg-gradient-to-br from-transparent via-black/[0.02] to-black/[0.04] rounded-xl"
      style={
        {
          "--color": computedColor,
          "--color-transparent": colorWithOpacity(computedColor, 0),
        } as CSSProperties
      }
    >
      {/* Connecting line between counter and chart */}
      <motion.div
        initial={{ opacity: 0, scaleY: 0, y: 5 }}
        animate={{ 
          opacity: shouldAnimate ? 0.3 : 0,
          scaleY: shouldAnimate ? 1 : 0,
          y: shouldAnimate ? 0 : 5,
        }}
        transition={{
          duration: 0.6,
          delay: startAnimationDelay + 1.2,
          ease: [0.25, 0.1, 0.25, 1],
        }}
        className="absolute top-[68px] left-1/2 -translate-x-1/2 w-[2px] h-16 bg-gradient-to-b from-[var(--color)] via-[var(--color)] to-transparent origin-top rounded-full"
      />
      
      <NumberFlowCounter
        toolTipValues={toolTipValues}
        shouldAnimate={shouldAnimate}
        startAnimationDelay={startAnimationDelay}
        hoveredValue={hoveredValue}
        hoveredIndex={hoveredIndex}
      />
      
      <div className="mt-8">
        <LineChart
          data={data}
          height={180}
          width={500}
          color={computedColor}
          shouldAnimate={shouldAnimate}
          startAnimationDelay={startAnimationDelay}
          onHover={handleHover}
          onHoverEnd={handleHoverEnd}
        />
      </div>
    </div>
  );
}