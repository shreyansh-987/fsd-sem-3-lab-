const { BaseAIProvider } = require('./aiProvider');

/**
 * Local Deterministic AI Provider
 * 
 * Classifies user intent and generates structured plans without external paid APIs.
 * Preserves high precision and clean tool routing for all data operations.
 */
class LocalAIProvider extends BaseAIProvider {
  constructor() {
    super('local');
  }

  /**
   * Plans a task deterministically based on keyword and intent classification
   */
  async planTask(userRequest, context = {}) {
    const req = (userRequest || '').trim().toLowerCase();

    // Determine specific goal from prompt
    let goal = 'Analyze dataset and extract meaningful findings';
    let steps = [];

    const isAnomalyFocus = req.includes('anomal') || req.includes('unusual') || req.includes('outlier') || req.includes('pattern');
    const isSummaryOnly = req.includes('summar') || req.includes('overview') || req.includes('describe') || req.includes('columns');
    const isReportFocus = req.includes('report') || req.includes('brief') || req.includes('executive');
    const isStatsFocus = req.includes('stat') || req.includes('mean') || req.includes('median') || req.includes('min') || req.includes('max');

    // Generate tailored goal description
    if (isAnomalyFocus) {
      goal = 'Analyze dataset and identify unusual patterns or anomalies';
    } else if (isReportFocus) {
      goal = 'Analyze data and prepare structured report findings';
    } else if (isSummaryOnly) {
      goal = 'Inspect dataset structure and summarize contents';
    } else {
      goal = `Analyze data to address objective: "${userRequest.trim()}"`;
    }

    // Step 1: Always inspect the dataset
    steps.push({
      id: 1,
      title: 'Inspect dataset',
      description: 'Read the uploaded dataset, verify columns and structure',
      tool: 'dataset_inspector',
      status: 'pending'
    });

    // Step 2: Data Analyzer (statistics)
    if (!isSummaryOnly || isStatsFocus) {
      steps.push({
        id: steps.length + 1,
        title: 'Analyze statistics',
        description: 'Calculate descriptive statistics (min, max, mean, median, distributions)',
        tool: 'data_analyzer',
        status: 'pending'
      });
    }

    // Step 3: Anomaly detection
    if (isAnomalyFocus || isReportFocus || (!isSummaryOnly && !isStatsFocus)) {
      steps.push({
        id: steps.length + 1,
        title: 'Detect anomalies',
        description: 'Identify unusual observations and statistical outliers (IQR/Z-Score)',
        tool: 'anomaly_detector',
        status: 'pending'
      });
    }

    // Step 4: Insight generation
    steps.push({
      id: steps.length + 1,
      title: 'Generate insights',
      description: 'Summarize important findings and synthesize recommendations',
      tool: 'insight_generator',
      status: 'pending'
    });

    // Step 5: Report generation (if requested)
    if (isReportFocus) {
      steps.push({
        id: steps.length + 1,
        title: 'Generate formal report',
        description: 'Compile full structured report and prepare PDF/JSON export artifacts',
        tool: 'report_generator',
        status: 'pending'
      });
    }

    return {
      goal,
      provider: 'LocalAIProvider (Deterministic Rule Engine)',
      steps
    };
  }

  /**
   * Generates natural language summary (delegates to resultSummarizer)
   */
  async generateResponse(userRequest, results, context = {}) {
    return null; // Handled by ResultSummarizer
  }
}

module.exports = {
  LocalAIProvider
};
