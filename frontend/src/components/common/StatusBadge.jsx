import React from 'react';

const statusConfig = {
  'Order Created': { cls: 'badge-created', dot: 'bg-blue-500', label: 'Created' },
  'Stitching': { cls: 'badge-stitching', dot: 'bg-amber-500', label: 'Stitching' },
  'Ready': { cls: 'badge-ready', dot: 'bg-emerald-500', label: 'Ready' },
  'Delivered': { cls: 'badge-delivered', dot: 'bg-slate-400', label: 'Delivered' },
};

export default function StatusBadge({ status }) {
  const config = statusConfig[status] || { cls: 'badge-created', dot: 'bg-blue-500', label: status };
  return (
    <span className={`inline-flex items-center gap-1.5 ${config.cls}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${config.dot}`}></span>
      {config.label}
    </span>
  );
}
