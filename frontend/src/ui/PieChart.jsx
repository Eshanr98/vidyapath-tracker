import React, { useEffect, useRef } from 'react'
import { Chart } from 'chart.js/auto'

export function PieChart({ labels, values }) {
  const ref = useRef(null)
  const chartRef = useRef(null)

  useEffect(() => {
    if (!ref.current) return
    if (chartRef.current) chartRef.current.destroy()
    const ctx = ref.current.getContext('2d')
    chartRef.current = new Chart(ctx, {
      type: 'pie',
      data: {
        labels,
        datasets: [{ data: values }]
      },
      options: {
        plugins: {
          legend: { position: 'bottom' }
        }
      }
    })
    return () => { chartRef.current && chartRef.current.destroy() }
  }, [labels, values])

  return <canvas ref={ref} width="400" height="400"></canvas>
}
