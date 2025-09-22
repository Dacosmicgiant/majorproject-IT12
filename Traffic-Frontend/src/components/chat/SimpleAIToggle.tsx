import type { AIService } from '../../api/types';

interface SimpleAIToggleProps {
  selectedService: AIService;
  onServiceChange: (service: AIService) => void;
  disabled?: boolean;
}

/**
 * Simple AI Service Toggle - just icons and a switch
 */
function SimpleAIToggle({ selectedService, onServiceChange, disabled = false }: SimpleAIToggleProps) {
  return (
    <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg mb-4">
      <div className="flex items-center space-x-3">
        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
          AI Service:
        </span>
        
        {/* Gemini Option */}
        <button
          onClick={() => !disabled && onServiceChange('gemini')}
          disabled={disabled}
          className={`flex items-center space-x-1 px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
            selectedService === 'gemini'
              ? 'bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 border border-blue-300 dark:border-blue-700'
              : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-400 border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-750'
          } ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
        >
          <span>🤖</span>
          <span>Gemini</span>
        </button>
        
        {/* Custom LLM Option */}
        <button
          onClick={() => !disabled && onServiceChange('custom')}
          disabled={disabled}
          className={`flex items-center space-x-1 px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
            selectedService === 'custom'
              ? 'bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300 border border-green-300 dark:border-green-700'
              : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-400 border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-750'
          } ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
        >
          <span>🧠</span>
          <span>Custom</span>
          {selectedService === 'custom' && (
            <span className="ml-1 text-xs bg-green-200 dark:bg-green-800 px-1 rounded">XAI</span>
          )}
        </button>
      </div>
    </div>
  );
}

export default SimpleAIToggle;