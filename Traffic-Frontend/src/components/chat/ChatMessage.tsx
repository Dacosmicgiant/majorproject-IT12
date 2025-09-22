import { useState } from 'react';
import type { Message } from '../../api/types';

interface ChatMessageProps {
  message: Message;
  isTyping?: boolean;
}

/**
 * Individual chat message component
 * Displays user and assistant messages with explainable AI data
 */
function ChatMessage({ message, isTyping = false }: ChatMessageProps) {
  const [showExplainableAI, setShowExplainableAI] = useState(false);
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    summary: true,
  });
  const isUser = message.role === 'user';
  
  // Format timestamp for display
  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: false 
    });
  };

  const getAIServiceName = (service?: string) => {
    switch (service) {
      case 'gemini': return 'Gemini AI';
      case 'custom': return 'Custom LLM';
      default: return 'AI Assistant';
    }
  };

  const toggleSection = (section: string) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  if (isTyping) {
    return (
      <div className="flex items-start space-x-3 mb-4">
        <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center flex-shrink-0">
          <span className="text-blue-600 dark:text-blue-400 text-sm font-semibold">AI</span>
        </div>
        <div className="bg-gray-100 dark:bg-gray-800 rounded-lg px-4 py-3 max-w-xs">
          <div className="flex space-x-1">
            <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
            <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
            <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
          </div>
        </div>
      </div>
    );
  }

  // Render the explainable AI section
  const renderExplainableAI = () => {
    if (!message.explainable_ai_data) return null;

    const { explanation, explanation_summary } = message.explainable_ai_data;

    const ExpandableSection = ({ 
      title, 
      children, 
      sectionKey,
      badge,
    }: { 
      title: string; 
      children: React.ReactNode; 
      sectionKey: string;
      badge?: string;
    }) => {
      const isExpanded = expandedSections[sectionKey] ?? false;
      
      return (
        <div className="border border-gray-200 dark:border-gray-600 rounded-lg mb-3">
          <button
            onClick={() => toggleSection(sectionKey)}
            className="w-full px-4 py-3 text-left flex items-center justify-between bg-gray-50 dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors rounded-t-lg"
          >
            <div className="flex items-center space-x-2">
              <span className="font-medium text-gray-900 dark:text-white">{title}</span>
              {badge && (
                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200">
                  {badge}
                </span>
              )}
            </div>
            <span className="text-gray-500 dark:text-gray-400">
              {isExpanded ? '−' : '+'}
            </span>
          </button>
          {isExpanded && (
            <div className="px-4 py-3 bg-white dark:bg-gray-800">
              {children}
            </div>
          )}
        </div>
      );
    };

    const InfoRow = ({ label, value, className = "" }: { label: string; value: any; className?: string }) => (
      <div className="flex justify-between items-start py-1">
        <span className="text-sm font-medium text-gray-600 dark:text-gray-400 mr-2">{label}:</span>
        <span className={`text-sm text-gray-900 dark:text-white text-right ${className}`}>
          {Array.isArray(value) ? value.join(', ') : String(value)}
        </span>
      </div>
    );

    const ConfidenceBadge = ({ level, percentage }: { level: string; percentage: number }) => {
      const getColor = (level: string) => {
        switch (level) {
          case 'high': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
          case 'medium': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
          case 'low': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
          default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
        }
      };

      return (
        <div className="flex items-center space-x-2">
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getColor(level)}`}>
            {level.toUpperCase()}
          </span>
          <span className="text-lg font-bold text-gray-900 dark:text-white">
            {percentage.toFixed(1)}%
          </span>
        </div>
      );
    };

    return (
      <div className="mt-4 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 border border-blue-200 dark:border-blue-700 rounded-lg p-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <span className="text-xl">🧠</span>
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">
              Explainable AI Analysis
            </h3>
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-purple-100 dark:bg-purple-900 text-purple-800 dark:text-purple-200">
              Custom LLM
            </span>
          </div>
          <div className="text-xs text-gray-500 dark:text-gray-400">
            {new Date(message.explainable_ai_data.timestamp).toLocaleString()}
          </div>
        </div>

        {/* Executive Summary */}
        <ExpandableSection title="🎯 Executive Summary" sectionKey="summary" badge="Key Insights">
          <div className="space-y-4">
            {/* Confidence Display */}
            {explanation_summary && (
              <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                <div className="flex justify-between items-center mb-2">
                  <span className="font-semibold text-gray-900 dark:text-white">Overall Confidence</span>
                  <ConfidenceBadge 
                    level={explanation_summary.confidence_level || 'unknown'} 
                    percentage={explanation_summary.confidence_percentage || 0} 
                  />
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-600 rounded-full h-2">
                  <div 
                    className={`h-2 rounded-full ${
                      explanation_summary.confidence_level === 'high' ? 'bg-green-500' :
                      explanation_summary.confidence_level === 'medium' ? 'bg-yellow-500' : 'bg-red-500'
                    }`}
                    style={{ width: `${explanation_summary.confidence_percentage || 0}%` }}
                  ></div>
                </div>
              </div>
            )}

            {/* Key Metrics */}
            {explanation_summary && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <InfoRow label="Processing Method" value={explanation_summary.processing_method || 'Unknown'} />
                <InfoRow label="Processing Time" value={`${(explanation_summary.processing_time_ms || 0).toFixed(1)}ms`} />
                <InfoRow label="Sources Used" value={explanation_summary.sources_used || 0} />
                <InfoRow label="Legal Sections" value={(explanation_summary.legal_sections || []).length} />
              </div>
            )}

            {/* Legal Sections */}
            {explanation_summary?.legal_sections && explanation_summary.legal_sections.length > 0 && (
              <div>
                <h4 className="font-medium text-gray-900 dark:text-white mb-2">📚 Legal References</h4>
                <div className="flex flex-wrap gap-2">
                  {explanation_summary.legal_sections.map((section: string, idx: number) => (
                    <span key={idx} className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200">
                      {section}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Penalty Amounts */}
            {explanation_summary?.penalty_amounts && explanation_summary.penalty_amounts.length > 0 && (
              <div>
                <h4 className="font-medium text-gray-900 dark:text-white mb-2">💰 Penalty Amounts</h4>
                <div className="flex flex-wrap gap-2">
                  {explanation_summary.penalty_amounts.map((penalty: string, idx: number) => (
                    <span key={idx} className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200">
                      {penalty}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Confidence Factors */}
            {explanation_summary?.key_confidence_factors && explanation_summary.key_confidence_factors.length > 0 && (
              <div>
                <h4 className="font-medium text-gray-900 dark:text-white mb-2">✅ Key Confidence Factors</h4>
                <ul className="text-sm text-green-700 dark:text-green-300 space-y-1">
                  {explanation_summary.key_confidence_factors.map((factor: string, idx: number) => (
                    <li key={idx} className="flex items-start">
                      <span className="mr-2">•</span>
                      <span>{factor}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </ExpandableSection>

        {/* Detailed Analysis */}
        {explanation && (
          <>
            {/* Confidence Analysis */}
            {explanation.confidence_explanation && (
              <ExpandableSection title="📊 Confidence Analysis" sectionKey="confidence" badge="Detailed">
                <div className="space-y-3">
                  <InfoRow label="Overall Confidence" value={`${(explanation.confidence_explanation.overall_confidence * 100).toFixed(1)}%`} />
                  <InfoRow label="Legal Section Confidence" value={`${(explanation.confidence_explanation.legal_section_confidence * 100).toFixed(1)}%`} />
                  <InfoRow label="Source Quality" value={`${(explanation.confidence_explanation.source_quality_confidence * 100).toFixed(1)}%`} />
                  <InfoRow label="Query Clarity" value={`${(explanation.confidence_explanation.query_clarity_confidence * 100).toFixed(1)}%`} />
                  
                  {explanation.confidence_explanation.factors_boosting_confidence && explanation.confidence_explanation.factors_boosting_confidence.length > 0 && (
                    <div>
                      <h4 className="font-medium text-green-700 dark:text-green-300 mb-1">⬆️ Boosting Factors:</h4>
                      <ul className="text-sm text-green-600 dark:text-green-400 space-y-1">
                        {explanation.confidence_explanation.factors_boosting_confidence.map((factor: string, idx: number) => (
                          <li key={idx}>• {factor}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {explanation.confidence_explanation.factors_reducing_confidence && explanation.confidence_explanation.factors_reducing_confidence.length > 0 && (
                    <div>
                      <h4 className="font-medium text-red-700 dark:text-red-300 mb-1">⬇️ Reducing Factors:</h4>
                      <ul className="text-sm text-red-600 dark:text-red-400 space-y-1">
                        {explanation.confidence_explanation.factors_reducing_confidence.map((factor: string, idx: number) => (
                          <li key={idx}>• {factor}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </ExpandableSection>
            )}

            {/* Legal Analysis */}
            {explanation.legal_analysis && (
              <ExpandableSection title="⚖️ Legal Analysis" sectionKey="legal" badge="Laws & Sections">
                <div className="space-y-3">
                  <InfoRow label="Legal Certainty" value={explanation.legal_analysis.legal_certainty} />
                  <InfoRow label="Jurisdiction" value={explanation.legal_analysis.jurisdiction_scope} />
                  
                  {/* Applicable Laws */}
                  {explanation.legal_analysis.applicable_laws && explanation.legal_analysis.applicable_laws.length > 0 && (
                    <div>
                      <h4 className="font-medium text-gray-900 dark:text-white mb-2">📖 Applicable Laws</h4>
                      <div className="flex flex-wrap gap-2">
                        {explanation.legal_analysis.applicable_laws.map((law: string, idx: number) => (
                          <span key={idx} className="inline-flex items-center px-3 py-1 rounded-lg text-sm font-medium bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200">
                            {law}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Legal Sections */}
                  {explanation.legal_analysis.legal_sections_referenced && explanation.legal_analysis.legal_sections_referenced.length > 0 && (
                    <div>
                      <h4 className="font-medium text-gray-900 dark:text-white mb-2">📝 Referenced Sections</h4>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                        {explanation.legal_analysis.legal_sections_referenced.map((section: string, idx: number) => (
                          <span key={idx} className="inline-flex items-center px-2 py-1 rounded text-xs font-mono bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200">
                            {section}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Penalty Amounts from Legal Analysis */}
                  {explanation.legal_analysis.penalty_amounts_mentioned && explanation.legal_analysis.penalty_amounts_mentioned.length > 0 && (
                    <div>
                      <h4 className="font-medium text-gray-900 dark:text-white mb-2">💸 Penalty Amounts</h4>
                      <div className="flex flex-wrap gap-2">
                        {explanation.legal_analysis.penalty_amounts_mentioned.map((penalty: string, idx: number) => (
                          <span key={idx} className="inline-flex items-center px-3 py-1 rounded-lg text-sm font-bold bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200">
                            {penalty}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </ExpandableSection>
            )}

            {/* Query Analysis */}
            {explanation.query_analysis && (
              <ExpandableSection title="🔍 Query Analysis" sectionKey="query" badge="Understanding">
                <div className="space-y-3">
                  <InfoRow label="Query Intent" value={explanation.query_analysis.query_intent} />
                  <InfoRow label="Complexity" value={explanation.query_analysis.query_complexity} />
                  <InfoRow label="Ambiguity Level" value={explanation.query_analysis.ambiguity_level} />
                  <InfoRow label="Legal Domain" value={explanation.query_analysis.legal_domain} />

                  {explanation.query_analysis.implicit_assumptions && explanation.query_analysis.implicit_assumptions.length > 0 && (
                    <div>
                      <h4 className="font-medium text-gray-900 dark:text-white mb-2">🤔 Implicit Assumptions</h4>
                      <ul className="space-y-1">
                        {explanation.query_analysis.implicit_assumptions.map((assumption: string, idx: number) => (
                          <li key={idx} className="flex items-start text-sm text-gray-600 dark:text-gray-400">
                            <span className="mr-2">•</span>
                            <span>{assumption}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </ExpandableSection>
            )}

            {/* Information Retrieval */}
            {explanation.retrieval_explanation && (
              <ExpandableSection title="🔎 Information Retrieval" sectionKey="retrieval" badge="RAG Details">
                <div className="space-y-3">
                  <InfoRow label="Chunks Retrieved" value={explanation.retrieval_explanation.chunks_retrieved} />
                  <InfoRow label="Total Searched" value={explanation.retrieval_explanation.total_chunks_searched?.toLocaleString()} />
                  <InfoRow label="Search Strategy" value={explanation.retrieval_explanation.search_strategy} />
                  <InfoRow label="Retrieval Time" value={`${explanation.retrieval_explanation.retrieval_time_ms?.toFixed(1)}ms`} />

                  {explanation.retrieval_explanation.top_similarity_scores && explanation.retrieval_explanation.top_similarity_scores.length > 0 && (
                    <div>
                      <h4 className="font-medium text-gray-900 dark:text-white mb-2">📈 Top Similarity Scores</h4>
                      <div className="flex flex-wrap gap-2">
                        {explanation.retrieval_explanation.top_similarity_scores.map((score: number, idx: number) => (
                          <div key={idx} className="bg-green-100 dark:bg-green-900 px-3 py-1 rounded-lg">
                            <span className="text-xs font-medium text-green-700 dark:text-green-300">#{idx + 1}</span>
                            <span className="ml-1 text-sm font-bold text-green-800 dark:text-green-200">{score.toFixed(3)}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </ExpandableSection>
            )}

            {/* Source Attribution */}
            {explanation.source_attribution && explanation.source_attribution.length > 0 && (
              <ExpandableSection title="📚 Source Attribution" sectionKey="sources" badge={`${explanation.source_attribution.length} Sources`}>
                <div className="space-y-4">
                  {explanation.source_attribution.map((source: any, idx: number) => (
                    <div key={idx} className="border border-gray-200 dark:border-gray-600 rounded-lg p-4 bg-gray-50 dark:bg-gray-700">
                      {/* Source Header */}
                      <div className="flex items-center justify-between mb-3">
                        <h5 className="font-medium text-gray-900 dark:text-white">
                          📄 Source #{source.chunk_id}
                        </h5>
                        <div className="flex items-center space-x-3">
                          <span className="text-xs bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 px-2 py-1 rounded">
                            Similarity: {source.similarity_score?.toFixed(3)}
                          </span>
                          <span className="text-xs bg-purple-100 dark:bg-purple-900 text-purple-800 dark:text-purple-200 px-2 py-1 rounded">
                            Contribution: {((source.confidence_contribution || 0) * 100).toFixed(1)}%
                          </span>
                        </div>
                      </div>

                      {/* Legal Sections */}
                      {source.legal_sections && source.legal_sections.length > 0 && (
                        <div className="mb-3">
                          <span className="text-xs font-medium text-gray-600 dark:text-gray-400">Legal Sections: </span>
                          {source.legal_sections.map((section: string, sIdx: number) => (
                            <span key={sIdx} className="inline-flex items-center px-2 py-0.5 ml-1 rounded text-xs bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 font-mono">
                              {section}
                            </span>
                          ))}
                        </div>
                      )}

                      {/* Relevance Explanation */}
                      {source.relevance_explanation && (
                        <div className="mb-3">
                          <span className="text-xs font-medium text-gray-600 dark:text-gray-400">Relevance: </span>
                          <span className="text-sm text-gray-900 dark:text-white">{source.relevance_explanation}</span>
                        </div>
                      )}

                      {/* Source Text */}
                      {source.text && (
                        <div className="bg-white dark:bg-gray-800 p-3 rounded border border-gray-200 dark:border-gray-600">
                          <div className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Source Text:</div>
                          <div className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
                            {source.text}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </ExpandableSection>
            )}

            {/* Processing Details */}
            <ExpandableSection title="⚙️ Processing Details" sectionKey="processing" badge="System Info">
              <div className="space-y-2">
                <InfoRow label="System Version" value={explanation.system_version} />
                <InfoRow label="Processing Time" value={`${(explanation.processing_time_ms || 0).toFixed(1)}ms`} />
                <InfoRow label="Explanation ID" value={explanation.explanation_id} className="font-mono text-xs" />
                
                {explanation.cache_explanation && (
                  <>
                    <InfoRow label="Cache Level" value={explanation.cache_explanation.cache_level_used} />
                    <InfoRow label="Cache Hit" value={explanation.cache_explanation.cache_hit ? 'Yes' : 'No'} />
                    <InfoRow label="Cache Lookup Time" value={`${explanation.cache_explanation.cache_lookup_time_ms?.toFixed(1)}ms`} />

                    {explanation.cache_explanation.cache_hierarchy_checked && explanation.cache_explanation.cache_hierarchy_checked.length > 0 && (
                      <div>
                        <h4 className="font-medium text-gray-900 dark:text-white mb-2">🗄️ Cache Hierarchy</h4>
                        <div className="flex flex-wrap gap-2">
                          {explanation.cache_explanation.cache_hierarchy_checked.map((cache: string, idx: number) => (
                            <span key={idx} className="inline-flex items-center px-2 py-1 rounded text-xs bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300">
                              {cache}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {explanation.cache_explanation.why_this_cache_level && (
                      <div className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg border border-blue-200 dark:border-blue-700">
                        <h4 className="font-medium text-blue-800 dark:text-blue-200 mb-1">Cache Decision</h4>
                        <p className="text-sm text-blue-700 dark:text-blue-300">
                          {explanation.cache_explanation.why_this_cache_level}
                        </p>
                      </div>
                    )}
                  </>
                )}
              </div>
            </ExpandableSection>
          </>
        )}

        {/* Footer */}
        <div className="mt-4 pt-3 border-t border-gray-200 dark:border-gray-600 text-xs text-gray-500 dark:text-gray-400 flex justify-between items-center">
          <span>Generated by Custom LLM</span>
          <span>Total Processing: {message.explainable_ai_data.processing_time_ms?.toFixed(1)}ms</span>
        </div>
      </div>
    );
  };

  return (
    <div className="mb-6">
      <div className={`flex items-start space-x-3 ${isUser ? 'flex-row-reverse space-x-reverse' : ''}`}>
        {/* Avatar */}
        <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
          isUser 
            ? 'bg-blue-600 text-white' 
            : 'bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-400'
        }`}>
          <span className="text-sm font-semibold">
            {isUser ? 'U' : (message.ai_service === 'custom' ? '🧠' : '🤖')}
          </span>
        </div>
        
        {/* Message content */}
        <div className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} flex-1`}>
          {/* Service indicator for assistant messages */}
          {!isUser && message.ai_service && (
            <div className="flex items-center space-x-2 mb-2">
              <span className="text-xs text-gray-500 dark:text-gray-400">
                Powered by {getAIServiceName(message.ai_service)}
              </span>
              {message.ai_service === 'custom' && message.explainable_ai_data && (
                <span className="inline-flex items-center px-1.5 py-0.5 rounded-full text-xs font-medium bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200">
                  Explainable AI Available
                </span>
              )}
            </div>
          )}
          
          {/* Main message bubble */}
          <div className={`rounded-lg px-4 py-3 ${
            isUser 
              ? 'bg-blue-600 text-white max-w-md' 
              : 'bg-white dark:bg-gray-800 text-gray-900 dark:text-white border border-gray-200 dark:border-gray-700 max-w-4xl'
          }`}>
            <p className="text-sm leading-relaxed whitespace-pre-wrap">
              {message.content}
            </p>
          </div>
          
          {/* Timestamp */}
          <span className="text-xs text-gray-500 dark:text-gray-400 mt-1 px-2">
            {formatTime(message.timestamp)}
          </span>
          
          {/* Explainable AI toggle for custom LLM responses */}
          {!isUser && message.ai_service === 'custom' && message.explainable_ai_data && (
            <div className="mt-3 w-full">
              <button
                onClick={() => setShowExplainableAI(!showExplainableAI)}
                className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-blue-100 to-purple-100 dark:from-blue-900/50 dark:to-purple-900/50 border border-blue-200 dark:border-blue-700 rounded-lg hover:from-blue-200 hover:to-purple-200 dark:hover:from-blue-800/50 dark:hover:to-purple-800/50 transition-colors"
              >
                <span className="text-lg">{showExplainableAI ? '🔼' : '🔽'}</span>
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  {showExplainableAI ? 'Hide' : 'Show'} Complete AI Analysis
                </span>
                <div className="flex items-center space-x-1 ml-2">
                  {message.explainable_ai_data.explanation_summary?.confidence_percentage && (
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200">
                      Confidence: {message.explainable_ai_data.explanation_summary.confidence_percentage.toFixed(0)}%
                    </span>
                  )}
                  {message.explainable_ai_data.explanation_summary?.sources_used && (
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200">
                      {message.explainable_ai_data.explanation_summary.sources_used} Sources
                    </span>
                  )}
                  {message.explainable_ai_data.explanation_summary?.processing_time_ms && (
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-purple-100 dark:bg-purple-900 text-purple-800 dark:text-purple-200">
                      {message.explainable_ai_data.explanation_summary.processing_time_ms.toFixed(0)}ms
                    </span>
                  )}
                </div>
              </button>
              
              {showExplainableAI && renderExplainableAI()}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default ChatMessage;