/**
 * Deterministic AI Insight Engine
 * 
 * Synthesizes mathematical observations from dataset profiling,
 * correlations, outliers, and quality assessments into categorized insights.
 * 
 * Categories:
 * - Overview
 * - Patterns
 * - Data Quality
 * - Relationships
 * - Potential Anomalies
 * 
 * Severity: 'info' | 'notice' | 'warning'
 */

class InsightEngine {
  /**
   * Generates structured insights from dataset profile
   * @param {object} profile - Complete profile from Data Engine
   */
  generateInsights(profile) {
    if (!profile || !profile.overview) {
      return [];
    }

    const { overview, columns, statistics, categoricalSummary, dateSummary, missingValues, duplicates, outliers, correlations, dataQuality } = profile;
    const insights = [];
    let idCounter = 1;

    // 1. Overview Insights
    insights.push({
      id: `ins_${idCounter++}`,
      category: 'Overview',
      title: 'Dataset Volume & Structure',
      description: `The dataset "${overview.filename}" contains ${overview.rowCount.toLocaleString()} rows and ${overview.columnCount} columns (${overview.numericCount} numeric, ${overview.categoricalCount} categorical, ${overview.dateCount} date).`,
      source: 'Data Engine Profiler',
      severity: 'info'
    });

    if (overview.dateCount > 0 && dateSummary) {
      const dateKeys = Object.keys(dateSummary);
      if (dateKeys.length > 0) {
        const dStat = dateSummary[dateKeys[0]];
        if (dStat && dStat.minimumDate && dStat.maximumDate) {
          insights.push({
            id: `ins_${idCounter++}`,
            category: 'Overview',
            title: 'Temporal Range',
            description: `Chronological coverage for "${dateKeys[0]}" spans from ${dStat.minimumDate} to ${dStat.maximumDate} across ${dStat.validDateCount} valid timestamp records.`,
            source: 'Date Profiler',
            severity: 'info'
          });
        }
      }
    }

    // 2. Data Quality Insights
    if (dataQuality) {
      if (dataQuality.missingCells > 0) {
        const highMissing = dataQuality.highMissingColumns || [];
        insights.push({
          id: `ins_${idCounter++}`,
          category: 'Data Quality',
          title: 'Missing Cell Audit',
          description: `${dataQuality.missingCells.toLocaleString()} missing cells detected (${dataQuality.missingPercentage}% of dataset). ${highMissing.length > 0 ? `High missingness observed in: ${highMissing.join(', ')}.` : 'Missingness is within standard tolerance.'}`,
          source: 'Quality Engine',
          severity: dataQuality.missingPercentage > 10 ? 'warning' : 'notice'
        });
      } else {
        insights.push({
          id: `ins_${idCounter++}`,
          category: 'Data Quality',
          title: 'Complete Data Integrity',
          description: 'Zero missing values detected across all columns. Dataset completeness is 100%.',
          source: 'Quality Engine',
          severity: 'info'
        });
      }

      if (dataQuality.duplicateRowCount > 0) {
        insights.push({
          id: `ins_${idCounter++}`,
          category: 'Data Quality',
          title: 'Duplicate Row Detection',
          description: `${dataQuality.duplicateRowCount} duplicate row(s) identified (${dataQuality.duplicatePercentage}% of total records). Review for redundant telemetry.`,
          source: 'Deduplication Scanner',
          severity: 'notice'
        });
      }
    }

    // 3. Statistical Patterns Insights
    if (statistics) {
      const numKeys = Object.keys(statistics);
      numKeys.forEach(col => {
        const stat = statistics[col];
        if (stat && stat.count > 0) {
          // Check skewness indicator (mean vs median divergence)
          if (stat.mean !== null && stat.median !== null && stat.median !== 0) {
            const diffPct = Math.abs((stat.mean - stat.median) / stat.median) * 100;
            if (diffPct > 25) {
              insights.push({
                id: `ins_${idCounter++}`,
                category: 'Patterns',
                title: `Distribution Skew in "${col}"`,
                description: `Mean (${stat.mean.toLocaleString()}) deviates by ${diffPct.toFixed(1)}% from median (${stat.median.toLocaleString()}), indicating right/left heavy distribution skewness.`,
                source: 'Descriptive Statistics',
                severity: 'notice'
              });
            }
          }
        }
      });
    }

    if (categoricalSummary) {
      const catKeys = Object.keys(categoricalSummary);
      if (catKeys.length > 0) {
        const topCatCol = catKeys[0];
        const catStat = categoricalSummary[topCatCol];
        if (catStat && catStat.topValues && catStat.topValues.length > 0) {
          const leader = catStat.topValues[0];
          insights.push({
            id: `ins_${idCounter++}`,
            category: 'Patterns',
            title: `Dominant Category in "${topCatCol}"`,
            description: `"${leader.value}" represents the primary segment with ${leader.count} occurrences (${leader.percentage}% share) across ${catStat.uniqueCount} distinct groups.`,
            source: 'Categorical Profiler',
            severity: 'info'
          });
        }
      }
    }

    // 4. Relationships & Correlations
    if (correlations && correlations.length > 0) {
      correlations.slice(0, 3).forEach(corr => {
        const absR = Math.abs(corr.correlation);
        if (absR >= 0.3) {
          insights.push({
            id: `ins_${idCounter++}`,
            category: 'Relationships',
            title: `Linear Correlation: ${corr.columnA} & ${corr.columnB}`,
            description: `Pearson coefficient r = ${corr.correlation > 0 ? `+${corr.correlation}` : corr.correlation} indicates a ${corr.strength.toLowerCase()} linear association across ${corr.sampleSize} observation pairs.`,
            source: 'Pearson Correlation Engine',
            severity: absR >= 0.7 ? 'notice' : 'info'
          });
        }
      });
    }

    // 5. Potential Anomalies
    if (outliers && outliers.length > 0) {
      outliers.forEach(outlier => {
        insights.push({
          id: `ins_${idCounter++}`,
          category: 'Potential Anomalies',
          title: `Statistical Outliers in "${outlier.column}"`,
          description: `${outlier.outlierCount} observation(s) (${outlier.outlierPercentage}%) fall outside IQR thresholds [${outlier.lowerBound} to ${outlier.upperBound}]. Highest sample deviation: ${outlier.sampleOutliers?.[0]?.deviation || 'flagged'}.`,
          source: '1.5x IQR Anomaly Detector',
          severity: 'warning'
        });
      });
    } else {
      insights.push({
        id: `ins_${idCounter++}`,
        category: 'Potential Anomalies',
        title: 'Variance Boundaries Normal',
        description: 'No observations exceed the 1.5x IQR statistical outlier threshold.',
        source: 'IQR Anomaly Detector',
        severity: 'info'
      });
    }

    return insights;
  }
}

module.exports = new InsightEngine();
