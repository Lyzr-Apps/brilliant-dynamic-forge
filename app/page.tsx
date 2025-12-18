'use client'

import React, { useState, useMemo, useCallback } from 'react'
import {
  ChevronDown, ChevronUp, Calculator, Zap, DollarSign,
  Copy, RefreshCw, Cpu, Database, Plug, Users,
  CheckCircle2, AlertCircle, TrendingUp, Sparkles
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Slider } from '@/components/ui/slider'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Separator } from '@/components/ui/separator'
import { cn } from '@/lib/utils'

// ============================================================================
// TYPES & INTERFACES
// ============================================================================

interface CostItem {
  category: string
  description: string
  cost: number
  quantity: number
  unit_cost: number
}

interface CostSummary {
  one_time_costs: number
  monthly_costs: number
  total_estimated_monthly_credits: number
}

interface ArchitectureComponents {
  agent_count: number
  knowledge_bases: number
  external_tools: string[]
  sessions_estimated: number
  rai_modules?: string[]
}

interface TokenEstimates {
  input_tokens_per_request: number
  output_tokens_per_response: number
  monthly_token_usage: number
}

interface ArchitectureDesign {
  pattern: string
  components: ArchitectureComponents
  token_estimates: TokenEstimates
}

interface CostBreakdown {
  itemized_costs: CostItem[]
  summary: CostSummary
}

interface CalculatorResult {
  problem_statement: string
  architecture_design: ArchitectureDesign
  cost_breakdown: CostBreakdown
  recommendations: string[]
}

interface AgentResponse {
  status: 'success' | 'error'
  result: CalculatorResult
  metadata: {
    agent_name: string
    timestamp: string
  }
}

// Model pricing per 1K tokens
const MODEL_PRICING = {
  'GPT 5': {
    input: 0.15,
    output: 0.60,
    label: 'GPT 5',
    description: 'Most capable, highest cost'
  },
  'GPT 5 Mini': {
    input: 0.05,
    output: 0.20,
    label: 'GPT 5 Mini',
    description: 'Balanced performance & cost'
  },
  'GPT 5 Nano': {
    input: 0.02,
    output: 0.08,
    label: 'GPT 5 Nano',
    description: 'Most economical option'
  }
}

type ModelKey = keyof typeof MODEL_PRICING

// ============================================================================
// COMPONENT: Header
// ============================================================================

function Header() {
  return (
    <div className="border-b border-blue-900/30 bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2 bg-blue-600 rounded-lg">
            <Sparkles className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-white">Lyzr</h1>
            <p className="text-sm text-blue-400">Credit Calculator</p>
          </div>
        </div>
        <p className="text-gray-400 text-sm mt-2">
          Estimate credits and costs for your AI agent architecture
        </p>
      </div>
    </div>
  )
}

// ============================================================================
// COMPONENT: Model Selector
// ============================================================================

interface ModelSelectorProps {
  selectedModel: ModelKey
  onModelChange: (model: ModelKey) => void
  sessions: number
}

function ModelSelector({ selectedModel, onModelChange, sessions }: ModelSelectorProps) {
  const estimateTokenCost = useCallback((model: ModelKey, avgTokens: number) => {
    const pricing = MODEL_PRICING[model]
    const monthlyTokens = sessions * avgTokens
    const costPerM = (pricing.input + pricing.output) / 2
    return (monthlyTokens * costPerM) / 1000
  }, [sessions])

  return (
    <Card className="bg-slate-800/50 border-slate-700">
      <CardHeader>
        <CardTitle className="text-white flex items-center gap-2">
          <Cpu className="w-5 h-5 text-blue-400" />
          Model Selection
        </CardTitle>
        <CardDescription>Choose your AI model (pricing shown for 1000 sessions)</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {(Object.keys(MODEL_PRICING) as ModelKey[]).map((model) => {
            const modelData = MODEL_PRICING[model]
            const estimatedCost = estimateTokenCost(model, 1000)
            const isSelected = selectedModel === model

            return (
              <button
                key={model}
                onClick={() => onModelChange(model)}
                className={cn(
                  'p-4 rounded-lg border-2 transition-all text-left',
                  isSelected
                    ? 'border-blue-500 bg-blue-500/10'
                    : 'border-slate-600 bg-slate-700/30 hover:border-blue-400'
                )}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-semibold text-white">{modelData.label}</p>
                    <p className="text-xs text-gray-400">{modelData.description}</p>
                  </div>
                  {isSelected && (
                    <div className="w-5 h-5 rounded-full bg-blue-500 flex items-center justify-center">
                      <CheckCircle2 className="w-4 h-4 text-white" />
                    </div>
                  )}
                </div>
                <div className="mt-3 pt-3 border-t border-slate-600">
                  <p className="text-sm text-blue-400">
                    ~${estimatedCost.toFixed(2)} estimated
                  </p>
                </div>
              </button>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}

// ============================================================================
// COMPONENT: Pricing Reference (Expandable Accordion)
// ============================================================================

function PricingReference() {
  const [expanded, setExpanded] = useState(false)

  return (
    <Card className="bg-slate-800/50 border-slate-700">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between p-6 hover:bg-slate-700/30 transition-colors"
      >
        <div className="flex items-center gap-2">
          <DollarSign className="w-5 h-5 text-blue-400" />
          <h3 className="text-white font-semibold">Pricing Reference</h3>
        </div>
        {expanded ? (
          <ChevronUp className="w-5 h-5 text-gray-400" />
        ) : (
          <ChevronDown className="w-5 h-5 text-gray-400" />
        )}
      </button>

      {expanded && (
        <div className="border-t border-slate-700">
          <CardContent className="pt-6">
            <div className="space-y-6">
              {/* Agent Creation */}
              <div>
                <h4 className="text-white font-semibold mb-2 flex items-center gap-2">
                  <Cpu className="w-4 h-4 text-blue-400" />
                  Agent Creation
                </h4>
                <p className="text-gray-300 text-sm">$50 per agent</p>
              </div>

              {/* Knowledge Base */}
              <div>
                <h4 className="text-white font-semibold mb-2 flex items-center gap-2">
                  <Database className="w-4 h-4 text-blue-400" />
                  Knowledge Base
                </h4>
                <p className="text-gray-300 text-sm">$50 per knowledge base</p>
              </div>

              {/* Tool Integration */}
              <div>
                <h4 className="text-white font-semibold mb-2 flex items-center gap-2">
                  <Plug className="w-4 h-4 text-blue-400" />
                  Tool Integration
                </h4>
                <p className="text-gray-300 text-sm">$20 per tool integration</p>
              </div>

              {/* Sessions */}
              <div>
                <h4 className="text-white font-semibold mb-2 flex items-center gap-2">
                  <Users className="w-4 h-4 text-blue-400" />
                  Sessions
                </h4>
                <p className="text-gray-300 text-sm">$0.001 per session (monthly)</p>
              </div>

              {/* Token Pricing */}
              <div>
                <h4 className="text-white font-semibold mb-3 flex items-center gap-2">
                  <Zap className="w-4 h-4 text-blue-400" />
                  Token Pricing (per 1K tokens)
                </h4>
                <div className="space-y-2">
                  {(Object.keys(MODEL_PRICING) as ModelKey[]).map((model) => (
                    <div key={model} className="bg-slate-700/50 p-3 rounded">
                      <p className="text-white font-medium text-sm">{MODEL_PRICING[model].label}</p>
                      <div className="flex justify-between text-gray-300 text-xs mt-1">
                        <span>Input: ${MODEL_PRICING[model].input.toFixed(3)}</span>
                        <span>Output: ${MODEL_PRICING[model].output.toFixed(3)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </CardContent>
        </div>
      )}
    </Card>
  )
}

// ============================================================================
// COMPONENT: Architecture Card
// ============================================================================

interface ArchitectureCardProps {
  architecture: ArchitectureDesign
  model: ModelKey
}

function ArchitectureCard({ architecture, model }: ArchitectureCardProps) {
  const components = architecture.components

  return (
    <Card className="bg-slate-800/50 border-slate-700 overflow-hidden">
      <CardHeader>
        <CardTitle className="text-white flex items-center gap-2">
          <Cpu className="w-5 h-5 text-blue-400" />
          Architecture Design
        </CardTitle>
        <CardDescription>Pattern: {architecture.pattern}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Architecture Pattern Visualization */}
        <div className="bg-gradient-to-r from-blue-900/20 to-slate-900/50 p-6 rounded-lg border border-blue-900/30">
          <div className="flex items-center justify-center gap-4 flex-wrap">
            <div className="flex flex-col items-center">
              <div className="w-12 h-12 bg-blue-500 rounded-lg flex items-center justify-center mb-2">
                <Cpu className="w-6 h-6 text-white" />
              </div>
              <p className="text-xs text-gray-300">Agent</p>
            </div>

            <div className="text-blue-400 text-2xl">→</div>

            <div className="flex flex-col items-center">
              <div className="w-12 h-12 bg-blue-500 rounded-lg flex items-center justify-center mb-2">
                <Database className="w-6 h-6 text-white" />
              </div>
              <p className="text-xs text-gray-300">Knowledge Base</p>
            </div>

            {components.external_tools.length > 0 && (
              <>
                <div className="text-blue-400 text-2xl">→</div>
                <div className="flex flex-col items-center">
                  <div className="w-12 h-12 bg-blue-500 rounded-lg flex items-center justify-center mb-2">
                    <Plug className="w-6 h-6 text-white" />
                  </div>
                  <p className="text-xs text-gray-300">Tools</p>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Components Summary */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-slate-700/30 p-3 rounded border border-slate-600">
            <p className="text-gray-400 text-xs">Agents</p>
            <p className="text-white text-2xl font-bold">{components.agent_count}</p>
          </div>

          <div className="bg-slate-700/30 p-3 rounded border border-slate-600">
            <p className="text-gray-400 text-xs">Knowledge Bases</p>
            <p className="text-white text-2xl font-bold">{components.knowledge_bases}</p>
          </div>

          <div className="bg-slate-700/30 p-3 rounded border border-slate-600">
            <p className="text-gray-400 text-xs">Tools</p>
            <p className="text-white text-2xl font-bold">{components.external_tools.length}</p>
          </div>

          <div className="bg-slate-700/30 p-3 rounded border border-slate-600">
            <p className="text-gray-400 text-xs">Sessions/mo</p>
            <p className="text-white text-2xl font-bold">{components.sessions_estimated.toLocaleString()}</p>
          </div>
        </div>

        {/* RAI Modules */}
        {components.rai_modules && components.rai_modules.length > 0 && (
          <div>
            <p className="text-white font-semibold text-sm mb-2">RAI Modules</p>
            <div className="flex flex-wrap gap-2">
              {components.rai_modules.map((module, i) => (
                <Badge key={i} variant="outline" className="bg-blue-500/10 border-blue-500/50 text-blue-300">
                  {module}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {/* External Tools */}
        {components.external_tools.length > 0 && (
          <div>
            <p className="text-white font-semibold text-sm mb-2">External Tools</p>
            <div className="flex flex-wrap gap-2">
              {components.external_tools.map((tool, i) => (
                <Badge key={i} variant="outline" className="bg-green-500/10 border-green-500/50 text-green-300">
                  {tool}
                </Badge>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

// ============================================================================
// COMPONENT: Token Estimate Card
// ============================================================================

interface TokenEstimateCardProps {
  tokens: TokenEstimates
  model: ModelKey
  sessions: number
}

function TokenEstimateCard({ tokens, model, sessions }: TokenEstimateCardProps) {
  const pricing = MODEL_PRICING[model]

  const monthlyInputTokens = tokens.input_tokens_per_request * sessions
  const monthlyOutputTokens = tokens.output_tokens_per_response * sessions

  const inputCost = (monthlyInputTokens * pricing.input) / 1000
  const outputCost = (monthlyOutputTokens * pricing.output) / 1000
  const totalTokenCost = inputCost + outputCost

  return (
    <Card className="bg-slate-800/50 border-slate-700">
      <CardHeader>
        <CardTitle className="text-white flex items-center gap-2">
          <Zap className="w-5 h-5 text-blue-400" />
          Token Estimates
        </CardTitle>
        <CardDescription>Model: {pricing.label}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-3">
          {/* Input Tokens */}
          <div>
            <div className="flex justify-between items-center mb-2">
              <p className="text-gray-300 text-sm">Input Tokens per Session</p>
              <p className="text-white font-semibold">{tokens.input_tokens_per_request.toLocaleString()}</p>
            </div>
            <p className="text-blue-400 text-xs">
              Monthly: {monthlyInputTokens.toLocaleString()} tokens
            </p>
            <p className="text-blue-400 text-xs mt-1">
              Cost: ${inputCost.toFixed(2)}
            </p>
          </div>

          <Separator className="bg-slate-600" />

          {/* Output Tokens */}
          <div>
            <div className="flex justify-between items-center mb-2">
              <p className="text-gray-300 text-sm">Output Tokens per Session</p>
              <p className="text-white font-semibold">{tokens.output_tokens_per_response.toLocaleString()}</p>
            </div>
            <p className="text-blue-400 text-xs">
              Monthly: {monthlyOutputTokens.toLocaleString()} tokens
            </p>
            <p className="text-blue-400 text-xs mt-1">
              Cost: ${outputCost.toFixed(2)}
            </p>
          </div>

          <Separator className="bg-slate-600" />

          {/* Total Token Cost */}
          <div className="bg-gradient-to-r from-blue-500/20 to-blue-400/10 p-4 rounded-lg border border-blue-500/30">
            <div className="flex justify-between items-center">
              <p className="text-white font-semibold">Total Token Cost (Monthly)</p>
              <p className="text-blue-400 text-2xl font-bold">${totalTokenCost.toFixed(2)}</p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

// ============================================================================
// COMPONENT: Cost Breakdown Table
// ============================================================================

interface CostBreakdownTableProps {
  breakdown: CostBreakdown
}

function CostBreakdownTable({ breakdown }: CostBreakdownTableProps) {
  const creationCosts = breakdown.itemized_costs.filter(
    item => ['Agent Creation', 'Knowledge Base', 'Tool Integration'].includes(item.category)
  )
  const tokenCosts = breakdown.itemized_costs.filter(
    item => item.category === 'Token Cost'
  )
  const sessionCosts = breakdown.itemized_costs.filter(
    item => item.category === 'Sessions'
  )

  const creationTotal = creationCosts.reduce((sum, item) => sum + item.cost, 0)
  const tokenTotal = tokenCosts.reduce((sum, item) => sum + item.cost, 0)
  const sessionTotal = sessionCosts.reduce((sum, item) => sum + item.cost, 0)

  return (
    <Card className="bg-slate-800/50 border-slate-700">
      <CardHeader>
        <CardTitle className="text-white flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-blue-400" />
          Cost Breakdown
        </CardTitle>
        <CardDescription>Itemized pricing estimate</CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="creation" className="w-full">
          <TabsList className="grid w-full grid-cols-3 bg-slate-700/50 border border-slate-600">
            <TabsTrigger value="creation" className="text-xs sm:text-sm">
              Creation
            </TabsTrigger>
            <TabsTrigger value="tokens" className="text-xs sm:text-sm">
              Tokens
            </TabsTrigger>
            <TabsTrigger value="sessions" className="text-xs sm:text-sm">
              Sessions
            </TabsTrigger>
          </TabsList>

          {/* Creation Costs */}
          <TabsContent value="creation" className="space-y-3 mt-4">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-600">
                    <th className="text-left text-gray-400 font-semibold py-2 px-2">Category</th>
                    <th className="text-right text-gray-400 font-semibold py-2 px-2">Qty</th>
                    <th className="text-right text-gray-400 font-semibold py-2 px-2">Cost</th>
                  </tr>
                </thead>
                <tbody>
                  {creationCosts.map((item, i) => (
                    <tr key={i} className="border-b border-slate-700/50 hover:bg-slate-700/20 transition-colors">
                      <td className="text-white py-3 px-2">
                        <div>
                          <p className="font-medium">{item.category}</p>
                          <p className="text-xs text-gray-400">{item.description}</p>
                        </div>
                      </td>
                      <td className="text-right text-gray-300 py-3 px-2">{item.quantity}</td>
                      <td className="text-right text-blue-400 font-semibold py-3 px-2">
                        ${item.cost.toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="bg-slate-700/30 p-3 rounded border border-slate-600 mt-4">
              <div className="flex justify-between">
                <p className="text-gray-300">Total Creation Costs</p>
                <p className="text-white font-bold">${creationTotal.toFixed(2)}</p>
              </div>
            </div>
          </TabsContent>

          {/* Token Costs */}
          <TabsContent value="tokens" className="space-y-3 mt-4">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-600">
                    <th className="text-left text-gray-400 font-semibold py-2 px-2">Category</th>
                    <th className="text-right text-gray-400 font-semibold py-2 px-2">Qty</th>
                    <th className="text-right text-gray-400 font-semibold py-2 px-2">Cost</th>
                  </tr>
                </thead>
                <tbody>
                  {tokenCosts.map((item, i) => (
                    <tr key={i} className="border-b border-slate-700/50 hover:bg-slate-700/20 transition-colors">
                      <td className="text-white py-3 px-2">
                        <div>
                          <p className="font-medium">{item.category}</p>
                          <p className="text-xs text-gray-400">{item.description}</p>
                        </div>
                      </td>
                      <td className="text-right text-gray-300 py-3 px-2">
                        {item.quantity.toLocaleString()}
                      </td>
                      <td className="text-right text-blue-400 font-semibold py-3 px-2">
                        ${item.cost.toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="bg-slate-700/30 p-3 rounded border border-slate-600 mt-4">
              <div className="flex justify-between">
                <p className="text-gray-300">Total Token Costs (Monthly)</p>
                <p className="text-white font-bold">${tokenTotal.toFixed(2)}</p>
              </div>
            </div>
          </TabsContent>

          {/* Session Costs */}
          <TabsContent value="sessions" className="space-y-3 mt-4">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-600">
                    <th className="text-left text-gray-400 font-semibold py-2 px-2">Category</th>
                    <th className="text-right text-gray-400 font-semibold py-2 px-2">Qty</th>
                    <th className="text-right text-gray-400 font-semibold py-2 px-2">Cost</th>
                  </tr>
                </thead>
                <tbody>
                  {sessionCosts.map((item, i) => (
                    <tr key={i} className="border-b border-slate-700/50 hover:bg-slate-700/20 transition-colors">
                      <td className="text-white py-3 px-2">
                        <div>
                          <p className="font-medium">{item.category}</p>
                          <p className="text-xs text-gray-400">{item.description}</p>
                        </div>
                      </td>
                      <td className="text-right text-gray-300 py-3 px-2">
                        {item.quantity.toLocaleString()}
                      </td>
                      <td className="text-right text-blue-400 font-semibold py-3 px-2">
                        ${item.cost.toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="bg-slate-700/30 p-3 rounded border border-slate-600 mt-4">
              <div className="flex justify-between">
                <p className="text-gray-300">Total Session Costs (Monthly)</p>
                <p className="text-white font-bold">${sessionTotal.toFixed(2)}</p>
              </div>
            </div>
          </TabsContent>
        </Tabs>

        {/* Cost Summary */}
        <div className="grid grid-cols-2 gap-3 mt-6">
          <div className="bg-slate-700/30 p-3 rounded border border-slate-600">
            <p className="text-gray-400 text-xs">One-Time Costs</p>
            <p className="text-white text-xl font-bold">
              ${breakdown.summary.one_time_costs.toFixed(2)}
            </p>
          </div>
          <div className="bg-blue-500/20 p-3 rounded border border-blue-500/30">
            <p className="text-gray-300 text-xs">Monthly Costs</p>
            <p className="text-blue-400 text-xl font-bold">
              ${breakdown.summary.monthly_costs.toFixed(2)}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

// ============================================================================
// COMPONENT: Total Estimate Badge
// ============================================================================

interface TotalEstimateBadgeProps {
  total: number
}

function TotalEstimateBadge({ total }: TotalEstimateBadgeProps) {
  return (
    <div className="bg-gradient-to-br from-blue-600 to-blue-500 p-8 rounded-lg border border-blue-400/50 text-center">
      <p className="text-blue-100 text-sm font-semibold mb-2">TOTAL MONTHLY CREDITS</p>
      <p className="text-white text-5xl font-bold mb-1">${total.toFixed(2)}</p>
      <p className="text-blue-100 text-xs">per month estimated cost</p>
    </div>
  )
}

// ============================================================================
// COMPONENT: Recommendations
// ============================================================================

interface RecommendationsProps {
  recommendations: string[]
}

function Recommendations({ recommendations }: RecommendationsProps) {
  return (
    <Card className="bg-slate-800/50 border-slate-700">
      <CardHeader>
        <CardTitle className="text-white flex items-center gap-2">
          <AlertCircle className="w-5 h-5 text-blue-400" />
          Recommendations
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ul className="space-y-3">
          {recommendations.map((rec, i) => (
            <li key={i} className="flex gap-3">
              <CheckCircle2 className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
              <p className="text-gray-300 text-sm">{rec}</p>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  )
}

// ============================================================================
// MAIN PAGE COMPONENT
// ============================================================================

export default function CreditCalculatorPage() {
  const AGENT_ID = '6943f2084f5531c6f3c74097'

  // Form state
  const [problemStatement, setProblemStatement] = useState('')
  const [selectedModel, setSelectedModel] = useState<ModelKey>('GPT 5 Mini')
  const [sessions, setSessions] = useState(1000)

  // Result state
  const [result, setResult] = useState<AgentResponse | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Calculate credits
  const handleCalculate = async () => {
    if (!problemStatement.trim()) {
      setError('Please describe your use case')
      return
    }

    setLoading(true)
    setError(null)

    try {
      const res = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          agent_id: AGENT_ID,
          message: `${problemStatement}\n\nUsing model: ${selectedModel}\nEstimated monthly sessions: ${sessions}`
        })
      })

      const data = await res.json()

      if (data.success && data.response) {
        setResult(data.response)
      } else {
        setError(data.error || 'Failed to calculate credits')
      }
    } catch (err) {
      setError('Network error. Please try again.')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  // Copy estimate to clipboard
  const handleCopyEstimate = () => {
    if (!result) return

    const text = `
Lyzr Credit Calculator Estimate
================================
Problem: ${result.result.problem_statement}
Model: ${selectedModel}
Sessions: ${sessions}

One-Time Costs: $${result.result.cost_breakdown.summary.one_time_costs.toFixed(2)}
Monthly Costs: $${result.result.cost_breakdown.summary.monthly_costs.toFixed(2)}
Total Monthly Credits: $${result.result.cost_breakdown.summary.total_estimated_monthly_credits.toFixed(2)}
    `.trim()

    navigator.clipboard.writeText(text)
  }

  // Reset form
  const handleReset = () => {
    setResult(null)
    setError(null)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      <Header />

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {!result ? (
          // Input Form
          <div className="max-w-2xl mx-auto space-y-6">
            {/* Problem Statement */}
            <Card className="bg-slate-800/50 border-slate-700">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <AlertCircle className="w-5 h-5 text-blue-400" />
                  What do you want to build?
                </CardTitle>
                <CardDescription>
                  Describe your AI agent architecture and use case
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Textarea
                  placeholder="Describe what you want to build (e.g., customer support chatbot with knowledge base and email integration)"
                  value={problemStatement}
                  onChange={(e) => setProblemStatement(e.target.value)}
                  className="bg-slate-700/50 border-slate-600 text-white placeholder:text-gray-500 min-h-32 resize-none"
                />
              </CardContent>
            </Card>

            {/* Model Selector */}
            <ModelSelector
              selectedModel={selectedModel}
              onModelChange={setSelectedModel}
              sessions={sessions}
            />

            {/* Sessions Estimator */}
            <Card className="bg-slate-800/50 border-slate-700">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <Users className="w-5 h-5 text-blue-400" />
                  Expected Monthly Sessions
                </CardTitle>
                <CardDescription>
                  Adjust the estimated monthly user sessions for your use case
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Slider
                  value={[sessions]}
                  onValueChange={(value) => setSessions(value[0])}
                  min={100}
                  max={10000}
                  step={100}
                  className="w-full"
                />
                <div className="flex items-center justify-between">
                  <p className="text-gray-400 text-sm">Sessions per month:</p>
                  <div className="flex items-center gap-2">
                    <Input
                      type="number"
                      value={sessions}
                      onChange={(e) => setSessions(Math.max(100, Math.min(10000, parseInt(e.target.value) || 100)))}
                      className="w-24 bg-slate-700/50 border-slate-600 text-white text-right"
                      min={100}
                      max={10000}
                    />
                    <p className="text-white font-semibold min-w-fit">{sessions.toLocaleString()}</p>
                  </div>
                </div>
                <Progress value={(sessions / 10000) * 100} className="bg-slate-700" />
              </CardContent>
            </Card>

            {/* Error Display */}
            {error && (
              <div className="bg-red-500/20 border border-red-500/50 p-4 rounded-lg flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                <p className="text-red-300 text-sm">{error}</p>
              </div>
            )}

            {/* Calculate Button */}
            <Button
              onClick={handleCalculate}
              disabled={loading || !problemStatement.trim()}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-6 text-lg rounded-lg transition-colors"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Calculating...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <Calculator className="w-5 h-5" />
                  Calculate Credits
                </span>
              )}
            </Button>

            {/* Pricing Reference */}
            <PricingReference />
          </div>
        ) : (
          // Results Panel
          <div className="space-y-6">
            {/* Summary Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h2 className="text-3xl font-bold text-white mb-1">Calculation Complete</h2>
                <p className="text-gray-400 text-sm">
                  Architecture: {result.result.architecture_design.pattern} Pattern
                </p>
              </div>
              <div className="flex gap-2">
                <Button
                  onClick={handleReset}
                  variant="outline"
                  className="border-slate-600 text-gray-300 hover:bg-slate-700/50"
                >
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Recalculate
                </Button>
                <Button
                  onClick={handleCopyEstimate}
                  variant="outline"
                  className="border-slate-600 text-gray-300 hover:bg-slate-700/50"
                >
                  <Copy className="w-4 h-4 mr-2" />
                  Copy
                </Button>
              </div>
            </div>

            {/* Total Estimate */}
            <TotalEstimateBadge
              total={result.result.cost_breakdown.summary.total_estimated_monthly_credits}
            />

            {/* Architecture Card */}
            <ArchitectureCard
              architecture={result.result.architecture_design}
              model={selectedModel}
            />

            {/* Token Estimates */}
            <TokenEstimateCard
              tokens={result.result.architecture_design.token_estimates}
              model={selectedModel}
              sessions={sessions}
            />

            {/* Cost Breakdown */}
            <CostBreakdownTable breakdown={result.result.cost_breakdown} />

            {/* Recommendations */}
            {result.result.recommendations && result.result.recommendations.length > 0 && (
              <Recommendations recommendations={result.result.recommendations} />
            )}

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3">
              <Button
                onClick={handleReset}
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-6"
              >
                <RefreshCw className="w-4 h-4 mr-2" />
                Recalculate
              </Button>
              <Button
                onClick={handleCopyEstimate}
                variant="outline"
                className="flex-1 border-blue-600 text-blue-400 hover:bg-blue-600/10"
              >
                <Copy className="w-4 h-4 mr-2" />
                Copy Estimate
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
