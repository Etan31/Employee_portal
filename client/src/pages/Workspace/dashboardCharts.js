const chartFonts = new WeakMap();
const fontLoads = new WeakSet();

export const chartColor = token => ({ chart }) => getComputedStyle(chart.canvas).getPropertyValue(token).trim();

const dashboardTypography = {
  id: 'nexusDashboardTypography',
  beforeUpdate(chart) {
    const { canvas } = chart;
    const computed = getComputedStyle(canvas);
    const size = parseFloat(computed.fontSize);
    const [primary, ...fallbacks] = computed.fontFamily.split(',');
    const fonts = canvas.ownerDocument.fonts;
    const request = `${size}px ${primary}`;
    const loaded = !fonts || fonts.check(request);
    chartFonts.set(chart, { family: loaded ? computed.fontFamily : fallbacks.join(',').trim(), size });

    // Redraw and remeasure text if the dashboard chart appears during font loading.
    if (!loaded && !fontLoads.has(chart)) {
      fontLoads.add(chart);
      fonts.load(request).then(() => {
        if (chart.canvas) chart.update('none');
      }).catch(() => {});
    }
  },
};

const chartFont = ({ chart }) => chartFonts.get(chart);
const tooltipTitleFont = context => ({ ...chartFont(context), weight: 'bold' });

export function dashboardChartProps(options) {
  const comparison = options.indexAxis === 'y';
  const scales = Object.fromEntries(Object.entries(options.scales).map(([name, scale]) => [name, {
    ...scale,
    ticks: {
      ...scale.ticks,
      font: chartFont,
      ...(comparison && name === 'y' && { callback: dashboardCategoryTick }),
    },
    title: { ...scale.title, font: chartFont },
  }]));

  return {
    style: { fontSize: 'var(--nx-fs-xs)' },
    plugins: [dashboardTypography],
    options: {
      ...options,
      scales,
      plugins: {
        ...options.plugins,
        tooltip: { ...options.plugins?.tooltip, bodyFont: chartFont, titleFont: tooltipTitleFont },
      },
    },
  };
}

// Fit comparison labels to the available chart width. Keep full names in the
// tooltips and values list, including when the axis needs an ellipsis.
function dashboardCategoryTick(value) {
  const label = this.getLabelForValue(value);
  const { chart } = this;
  // Chart.js allows half the plot width for the category gutter, including its padding.
  const maxWidth = chart.width / 2 - 12;
  const { family, size } = chartFonts.get(chart);
  const { ctx } = chart;
  ctx.save();
  ctx.font = `${size}px ${family}`;
  const fits = text => ctx.measureText(text).width <= maxWidth;

  const words = label.trim().split(/\s+/);
  const split = words.findIndex((_, index) => index > 0 && !fits(words.slice(0, index + 1).join(' ')));
  const lines = split === -1 ? [label] : [words.slice(0, split).join(' '), words.slice(split).join(' ')];
  const result = lines.map(text => {
    if (fits(text)) return text;
    const letters = Array.from(text);
    let low = 0;
    let high = letters.length - 1;
    while (low < high) {
      const mid = Math.ceil((low + high) / 2);
      if (fits(`${letters.slice(0, mid).join('')}…`)) low = mid;
      else high = mid - 1;
    }
    return `${letters.slice(0, low).join('').trimEnd()}…`;
  });
  ctx.restore();
  return result;
}
