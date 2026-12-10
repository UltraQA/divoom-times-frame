export const deviceCalibration = {
  '4:144': { label: 'Clock 144 calibrated from ClockId 60004', factor: 0.5 },
  '37:98': { label: 'Weekday 98 calibrated from ClockId 60004', factor: 0.5 },
  '194:98': { label: 'Month 98 calibrated from ClockId 60004', factor: 0.5 },
  '8:98': { label: 'Day 98 calibrated from ClockId 60004', factor: 0.5 },
  '7:98': { label: 'Year 98 calibrated from ClockId 60004', factor: 0.5 }
};

export const fallbackCalibration = { label: 'Generic Divoom approximation', factor: 0.5 };

export function calibrationFor(widgetId, block) {
  if (block?.type === 'weather') return { label: 'Weather calibrated in device pixels', factor: 1 };
  const disp = { time: 4, date: 37 }[widgetId] ?? null;
  return deviceCalibration[`${disp}:${block.fontId}`] ?? fallbackCalibration;
}

