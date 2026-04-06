import React from 'react'
import { TrendingUp, TrendingDown, Minus } from 'lucide-react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceArea,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { ScoredResult } from '../utils/scoring'
import { useLanguage } from '../contexts/LanguageContext'
import { getTranslation } from '../i18n/translations'

interface RiskTrendChartProps {
  assessments: ScoredResult[]
}

interface ChartPoint {
  score: number
  riskTier: 'negative' | 'positive'
  shortDate: string
  fullDate: string
}

interface TooltipContentProps {
  active?: boolean
  payload?: Array<{ payload: ChartPoint }>
  tooltipScoreLabel: string
  screenNegativeLabel: string
  screenPositiveLabel: string
}

function RiskTooltipContent({
  active,
  payload,
  tooltipScoreLabel,
  screenNegativeLabel,
  screenPositiveLabel,
}: TooltipContentProps) {
  if (!active || !payload?.length) {
    return null
  }

  const point = payload[0].payload
  const isNegative = point.riskTier === 'negative'

  return (
    <div className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm shadow-lg">
      <p className="font-semibold text-slate-900">{point.fullDate}</p>
      <p className="mt-1 text-slate-700">{tooltipScoreLabel.replace('{{score}}', String(point.score))}</p>
      <p
        className="text-xs font-semibold uppercase tracking-wide"
        style={{ color: isNegative ? '#059669' : '#DC2626' }}
      >
        {isNegative ? screenNegativeLabel : screenPositiveLabel}
      </p>
    </div>
  )
}

export function RiskTrendChart({ assessments }: RiskTrendChartProps) {
  const { language } = useLanguage()
  const copy = getTranslation(language)
  const locale = language === 'tl' ? 'tl-PH' : 'en-US'

  const sortedAssessments = [...assessments].sort(
    (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime(),
  )
  const recentAssessments = sortedAssessments.slice(-7)
  const chartData: ChartPoint[] = recentAssessments.map((assessment) => {
    const date = new Date(assessment.timestamp)
    return {
      score: assessment.totalScore,
      riskTier: assessment.riskTier,
      shortDate: date.toLocaleDateString(locale, {
        month: 'short',
        day: 'numeric',
      }),
      fullDate: date.toLocaleDateString(locale, {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
    }
  })

  if (recentAssessments.length === 0) {
    return (
      <div className="bato-card bg-white border border-slate-200 p-6 h-full flex items-center justify-center">
        <div className="text-center text-gray-500">
          <TrendingUp className="w-12 h-12 mx-auto mb-2 opacity-30" />
          <p className="text-sm">{copy.chart.noAssessmentDataYet}</p>
          <p className="text-xs mt-1">{copy.chart.completeFirstScreening}</p>
        </div>
      </div>
    )
  }

  const maxScore = 12

  let TrendIcon = Minus
  let trendColor = '#64748B'
  let trendText = copy.chart.noChange

  if (recentAssessments.length >= 2) {
    const firstScore = recentAssessments[0].totalScore
    const lastScore = recentAssessments[recentAssessments.length - 1].totalScore
    if (lastScore < firstScore) {
      TrendIcon = TrendingDown
      trendColor = '#059669'
      trendText = copy.chart.improving
    } else if (lastScore > firstScore) {
      TrendIcon = TrendingUp
      trendColor = '#DC2626'
      trendText = copy.chart.increasing
    }
  }

  return (
    <div className="bato-card bg-white border border-slate-200 p-6 h-full">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-slate-900">{copy.chart.riskScoreTrend}</h3>
        <div className="flex items-center gap-2" style={{ color: trendColor }}>
          <TrendIcon className="w-5 h-5" />
          <span className="text-sm font-medium">{trendText}</span>
        </div>
      </div>

      <div className="h-[250px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={chartData}
            margin={{ top: 10, right: 12, bottom: 6, left: 8 }}
          >
            <defs>
              <linearGradient id="riskScoreFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#1A56DB" stopOpacity={0.28} />
                <stop offset="100%" stopColor="#1A56DB" stopOpacity={0.04} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
            <ReferenceArea y1={0} y2={3.99} fill="#059669" fillOpacity={0.1} />
            <ReferenceLine y={4} stroke="#DC2626" strokeDasharray="5 5" />
            <XAxis
              dataKey="shortDate"
              tickLine={false}
              axisLine={false}
              tick={{ fill: '#64748B', fontSize: 12 }}
            />
            <YAxis
              type="number"
              domain={[0, maxScore]}
              ticks={[0, 2, 4, 6, 8, 10, 12]}
              tickLine={false}
              axisLine={false}
              tick={{ fill: '#64748B', fontSize: 12 }}
              label={{ value: copy.chart.riskScoreLabel, angle: -90, position: 'insideLeft', fill: '#64748B', dx: -4 }}
            />
            <Tooltip
              cursor={{ stroke: '#1A56DB', strokeOpacity: 0.25, strokeWidth: 1 }}
              content={(
                <RiskTooltipContent
                  tooltipScoreLabel={copy.chart.tooltipScore}
                  screenNegativeLabel={copy.chart.screenNegative}
                  screenPositiveLabel={copy.chart.screenPositive}
                />
              )}
            />
            <Area
              type="monotone"
              dataKey="score"
              stroke="#1A56DB"
              strokeWidth={3}
              fill="url(#riskScoreFill)"
              dot={{ r: 4, strokeWidth: 2, fill: '#FFFFFF', stroke: '#1A56DB' }}
              activeDot={{ r: 6, fill: '#1A56DB', strokeWidth: 2, stroke: '#FFFFFF' }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-center gap-4 text-xs text-slate-700">
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: '#059669' }} />
          <span>{copy.chart.safeZone}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: '#DC2626' }} />
          <span>{copy.chart.positiveThreshold}</span>
        </div>
      </div>
    </div>
  )
}
