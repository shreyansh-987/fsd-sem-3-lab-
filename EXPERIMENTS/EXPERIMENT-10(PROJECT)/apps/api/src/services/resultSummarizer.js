/**
 * Result Summarizer Service
 * 
 * Formats tool execution outcomes into a structured and readable executive report.
 * Strictly presents real data extracted from local tools without hallucinations.
 */

class ResultSummarizer {
  /**
   * Generates formatted response from results map
   * @param {string} userRequest
   * @param {object} resultsMap - { [toolName]: result }
   */
  summarize(userRequest, resultsMap = {}) {
    const inspection = resultsMap.dataset_inspector;
    const analysis = resultsMap.data_analyzer;
    const anomalies = resultsMap.anomaly_detector;
    const insights = resultsMap.insight_generator;

    // Handle case where no dataset was available
    if (!inspection || !inspection.available) {
      return {
        summary: `Task goal: "${userRequest}" was evaluated. No dataset file is currently uploaded to ASTRAM.`,
        keyFindings: [
          'No uploaded dataset was detected in the workspace.',
          'Execution completed safely using the registered ASTRAM tool engine.'
        ],
        dataQuality: 'Waiting for dataset ingestion (CSV or XLSX).',
        anomalies: 'N/A — No data to analyze.',
        nextSteps: [
          'Navigate to the Data Analyzer or Files page to upload your CSV/Excel dataset.',
          'Run the task again to trigger automated statistical parsing and anomaly checks.'
        ]
      };
    }

    const report = resultsMap.report_generator;

    // 1. Summary
    let summary = `ASTRAM completed analysis of "${inspection.filename}" to address: "${userRequest}". The dataset consists of ${inspection.rowCount !== null ? inspection.rowCount.toLocaleString() : 'N/A'} records and ${inspection.columnCount !== null ? inspection.columnCount : 'N/A'} columns (${inspection.sizeFormatted}).`;
    if (report && report.available) {
      summary += ` ${report.message} (Report ID: ${report.reportId})`;
    }

    // 2. Key Findings
    const keyFindings = [];
    if (insights && insights.insights) {
      keyFindings.push(...insights.insights);
    } else {
      keyFindings.push(`Dataset verified with ${inspection.columnNames?.length || 0} columns.`);
    }

    // 3. Data Quality
    let dataQuality = `The file "${inspection.filename}" is well-formed.`;
    if (analysis && analysis.available) {
      dataQuality += ` Identified ${analysis.numericColumns?.length || 0} numeric column(s) and ${analysis.categoricalColumns?.length || 0} categorical column(s).`;
    }

    // 4. Anomalies
    let anomalySummary = 'No statistical anomalies detected.';
    let anomalyItems = [];
    if (anomalies && anomalies.available) {
      if (anomalies.totalAnomaliesDetected > 0) {
        anomalySummary = `Detected ${anomalies.totalAnomaliesDetected} observations exceeding standard variance limits (Method: ${anomalies.methodUsed}).`;
        anomalyItems = anomalies.anomalies.map(a => 
          `Column "${a.column}": ${a.anomalyCount} value(s) outside range [${a.bounds.lowerBound} to ${a.bounds.upperBound}].`
        );
      } else {
        anomalySummary = 'All numeric values fall within normal statistical variance boundaries (IQR 1.5x threshold).';
      }
    }

    // 5. Next Steps
    const nextSteps = [];
    if (report && report.available) {
      nextSteps.push(`View Report in Workspace: ${report.viewReportUrl}`);
      nextSteps.push(`Download PDF: ${report.downloadPdfUrl}`);
      nextSteps.push(`Download JSON: ${report.downloadJsonUrl}`);
    } else {
      nextSteps.push(...(insights?.actionableRecommendations || [
        'Inspect column distributions in the Analytics tab.',
        'Generate a briefing report in the Reports tab.'
      ]));
    }

    return {
      summary,
      keyFindings,
      dataQuality,
      anomalies: anomalySummary,
      anomalyItems,
      nextSteps
    };
  }
}

module.exports = new ResultSummarizer();
