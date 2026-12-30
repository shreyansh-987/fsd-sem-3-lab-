const PDFDocument = require('pdfkit');
const fileService = require('./file.service');
const insightEngine = require('./insightEngine');
const chartDataService = require('./chartDataService');

/**
 * ASTRAM Professional Report Service
 * 
 * Aggregates real dataset analytics, builds normalized report data models,
 * generates structured PDF documents with vector charts, and manages report history.
 */
class ReportService {
  constructor() {
    this.reports = new Map();
  }

  /**
   * Generates a complete normalized report model from real dataset profiling
   * @param {string} datasetId 
   * @param {object} options 
   */
  async buildReportModel(datasetId, options = {}) {
    const profile = await fileService.getDatasetProfile(datasetId);
    if (!profile) {
      throw new Error(`Dataset with ID "${datasetId}" not found or not yet profiled.`);
    }

    const {
      title = 'ASTRAM Data Analysis Report',
      subtitle = 'Comprehensive Automated Analytics & Statistical Report',
      author = 'ASTRAM AI Agent',
      date = new Date().toISOString().split('T')[0],
      sections = {}
    } = options;

    const sectionsConfig = {
      executiveSummary: sections.executiveSummary !== false,
      datasetOverview: sections.datasetOverview !== false,
      keyMetrics: sections.keyMetrics !== false,
      dataQuality: sections.dataQuality !== false,
      statisticalAnalysis: sections.statisticalAnalysis !== false,
      charts: sections.charts !== false,
      correlations: sections.correlations !== false,
      potentialOutliers: sections.potentialOutliers !== false,
      aiInsights: sections.aiInsights !== false,
      methodology: sections.methodology !== false
    };

    const overview = profile.overview || {};
    const columns = profile.columns || [];
    const statistics = profile.statistics || {};
    const missingValues = profile.missingValues || {};
    const dataQuality = profile.dataQuality || {};
    const outliers = profile.outliers || [];
    const correlations = profile.correlations || [];

    const duplicatesCount = dataQuality.duplicateRowCount !== undefined ? dataQuality.duplicateRowCount : (overview.duplicateRows || 0);
    const duplicatesPct = dataQuality.duplicatePercentage !== undefined ? dataQuality.duplicatePercentage : (overview.duplicatePercentage || 0);
    const completenessPct = dataQuality.completenessPercentage !== undefined ? dataQuality.completenessPercentage : (overview.completenessPercentage || 100);
    const missingPct = dataQuality.missingPercentage !== undefined ? dataQuality.missingPercentage : (overview.missingPercentage || 0);
    const missingCells = dataQuality.missingCells !== undefined ? dataQuality.missingCells : (overview.missingCells || 0);
    const totalCells = dataQuality.totalCells !== undefined ? dataQuality.totalCells : (overview.totalCells || 0);

    // 1. Dynamic Key Metrics
    const dynamicKPIs = [];
    if (statistics) {
      for (const [colName, stats] of Object.entries(statistics)) {
        if (!stats) continue;
        const sumVal = stats.sum !== undefined && stats.sum !== null ? Number(stats.sum) : 0;
        const meanVal = stats.mean !== undefined && stats.mean !== null ? Number(stats.mean) : 0;

        if (colName.toLowerCase().includes('revenue') || colName.toLowerCase().includes('sales') || colName.toLowerCase().includes('amount')) {
          dynamicKPIs.push({
            label: `Total ${colName}`,
            value: Number(sumVal.toFixed(2)).toLocaleString(),
            type: 'currency'
          });
          dynamicKPIs.push({
            label: `Average ${colName}`,
            value: Number(meanVal.toFixed(2)).toLocaleString(),
            type: 'numeric'
          });
        } else if (colName.toLowerCase().includes('unit') || colName.toLowerCase().includes('quantity') || colName.toLowerCase().includes('count')) {
          dynamicKPIs.push({
            label: `Total ${colName}`,
            value: Number(sumVal.toFixed(0)).toLocaleString(),
            type: 'numeric'
          });
        }
      }
    }

    // 2. Statistical Analysis List
    const statisticalAnalysis = [];
    if (statistics) {
      for (const [col, stats] of Object.entries(statistics)) {
        if (!stats) continue;
        const mean = stats.mean !== undefined && stats.mean !== null ? Number(stats.mean) : 0;
        const median = stats.median !== undefined && stats.median !== null ? Number(stats.median) : 0;
        const min = stats.min !== undefined && stats.min !== null ? Number(stats.min) : 0;
        const max = stats.max !== undefined && stats.max !== null ? Number(stats.max) : 0;
        const stdDev = (stats.stdDev !== undefined && stats.stdDev !== null ? stats.stdDev : stats.standardDeviation) || 0;
        const sum = stats.sum !== undefined && stats.sum !== null ? Number(stats.sum) : 0;
        const q1 = stats.q1 !== undefined && stats.q1 !== null ? Number(stats.q1) : 0;
        const q3 = stats.q3 !== undefined && stats.q3 !== null ? Number(stats.q3) : 0;
        const iqr = stats.iqr !== undefined && stats.iqr !== null ? Number(stats.iqr) : 0;

        statisticalAnalysis.push({
          column: col,
          mean: Number(mean.toFixed(2)),
          median: Number(median.toFixed(2)),
          min: Number(min.toFixed(2)),
          max: Number(max.toFixed(2)),
          stdDev: Number(Number(stdDev).toFixed(2)),
          sum: Number(sum.toFixed(2)),
          q1: Number(q1.toFixed(2)),
          q3: Number(q3.toFixed(2)),
          iqr: Number(iqr.toFixed(2))
        });
      }
    }

    // 3. Correlations with qualitative strengths
    const correlationList = (correlations || []).map(c => {
      const corrVal = c.correlation !== undefined ? c.correlation : (c.r !== undefined ? c.r : 0);
      const absR = Math.abs(corrVal);
      let strength = 'Very Weak';
      if (absR >= 0.8) strength = 'Very Strong';
      else if (absR >= 0.6) strength = 'Strong';
      else if (absR >= 0.4) strength = 'Moderate';
      else if (absR >= 0.2) strength = 'Weak';

      return {
        col1: c.col1,
        col2: c.col2,
        correlation: Number(Number(corrVal).toFixed(4)),
        strength,
        direction: corrVal >= 0 ? 'Positive' : 'Negative'
      };
    });

    // 4. Potential Outliers
    const outlierList = (outliers || []).map(o => {
      const count = o.count !== undefined ? o.count : (o.outlierCount !== undefined ? o.outlierCount : 0);
      const percentage = o.percentage !== undefined ? o.percentage : (o.outlierPercentage !== undefined ? o.outlierPercentage : 0);
      const lowerBound = o.lowerBound !== undefined ? o.lowerBound : 0;
      const upperBound = o.upperBound !== undefined ? o.upperBound : 0;
      const q1 = o.q1 !== undefined ? o.q1 : 0;
      const q3 = o.q3 !== undefined ? o.q3 : 0;
      const iqr = o.iqr !== undefined ? o.iqr : 0;

      return {
        column: o.column,
        count,
        percentage: Number(Number(percentage).toFixed(2)),
        lowerBound: Number(Number(lowerBound).toFixed(2)),
        upperBound: Number(Number(upperBound).toFixed(2)),
        q1: Number(Number(q1).toFixed(2)),
        q3: Number(Number(q3).toFixed(2)),
        iqr: Number(Number(iqr).toFixed(2)),
        sampleIndices: o.indices || (o.sampleOutliers ? o.sampleOutliers.map(s => s.row) : [])
      };
    });

    // 5. Categorized Insights from Engine
    const insights = insightEngine.generateInsights(profile);

    // 6. Executive Summary Narrative
    const keyFindings = [];
    keyFindings.push(`Dataset comprises ${(overview.rowCount || 0).toLocaleString()} records across ${overview.columnCount || 0} attributes with ${Number(completenessPct).toFixed(1)}% completeness.`);
    if (duplicatesCount > 0) {
      keyFindings.push(`Detected ${duplicatesCount} duplicate row(s) representing ${Number(duplicatesPct).toFixed(2)}% of the dataset.`);
    } else {
      keyFindings.push(`Zero duplicate rows identified across all records.`);
    }

    if (correlationList.length > 0) {
      const topCorr = correlationList[0];
      keyFindings.push(`Strongest linear correlation observed between "${topCorr.col1}" and "${topCorr.col2}" (r = ${topCorr.correlation} - ${topCorr.strength} ${topCorr.direction}).`);
    }

    const totalOutliers = outlierList.reduce((acc, curr) => acc + curr.count, 0);
    if (totalOutliers > 0) {
      keyFindings.push(`Identified ${totalOutliers} total potential outlier observations across numeric columns using the standard 1.5 × IQR rule.`);
    }

    // 7. Aggregate Chart Slices
    const chartSlices = [];
    try {
      const defaultCharts = chartDataService.getDefaultCharts(datasetId);
      for (const [key, cfg] of Object.entries(defaultCharts)) {
        const slice = await chartDataService.getChartData(datasetId, cfg);
        chartSlices.push({
          key,
          ...slice
        });
      }
    } catch (e) {
      // Non-fatal chart collection
    }

    // 8. Methodology
    const methodology = {
      ingestion: 'Direct CSV/XLSX stream parsing with rigorous schema inference and automated type casting.',
      typeDetection: 'Multi-pass pattern matching differentiating continuous numerics, discrete categories, and ISO/standard date formats.',
      statistics: 'Parametric and non-parametric descriptive statistics calculated across sample distributions.',
      outliers: 'Tukey’s IQR rule (Q1 - 1.5×IQR, Q3 + 1.5×IQR). Flagged records represent potential statistical outliers and do not denote inherent recording error.',
      correlations: 'Pearson product-moment correlation coefficient (r). Evaluates linear association strength without establishing causality.'
    };

    const reportId = `rep_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`;

    const reportModel = {
      id: reportId,
      datasetId,
      title,
      subtitle,
      author,
      date,
      sectionsConfig,
      metadata: {
        generatedAt: new Date().toISOString(),
        version: '1.0.0',
        system: 'ASTRAM AI Autonomous Data Engine'
      },
      executiveSummary: {
        datasetName: overview.filename,
        overviewText: `This analytical report provides automated descriptive profiling, statistical modeling, data quality verification, and correlation analysis for the dataset "${overview.filename}".`,
        keyFindings
      },
      datasetOverview: {
        filename: overview.filename,
        fileType: overview.fileType,
        rowCount: overview.rowCount,
        columnCount: overview.columnCount,
        numericCount: overview.numericCount,
        categoricalCount: overview.categoricalCount,
        dateCount: overview.dateCount,
        uploadedAt: overview.uploadedAt,
        columns
      },
      keyMetrics: {
        totalRows: overview.rowCount || 0,
        totalColumns: overview.columnCount || 0,
        missingPercentage: Number(Number(missingPct).toFixed(2)),
        duplicatePercentage: Number(Number(duplicatesPct).toFixed(2)),
        numericFields: overview.numericCount || 0,
        categoricalFields: overview.categoricalCount || 0,
        dateFields: overview.dateCount || 0,
        dynamicKPIs
      },
      dataQuality: {
        completeness: Number(Number(completenessPct).toFixed(2)),
        missingCells: missingCells,
        totalCells: totalCells,
        duplicateRows: duplicatesCount,
        invalidValues: dataQuality.invalidValues || 0,
        unknownTypes: dataQuality.unknownTypeCount || 0,
        missingByColumn: missingValues
      },
      statisticalAnalysis,
      correlations: correlationList,
      potentialOutliers: outlierList,
      charts: chartSlices,
      aiInsights: insights,
      methodology
    };

    // Save to history
    this.reports.set(reportId, {
      id: reportId,
      datasetId,
      datasetName: overview.filename,
      title,
      subtitle,
      author,
      createdAt: reportModel.metadata.generatedAt,
      format: 'PDF / JSON',
      model: reportModel
    });

    return reportModel;
  }

  /**
   * List all generated reports
   */
  listReports() {
    return Array.from(this.reports.values()).map(r => ({
      id: r.id,
      datasetId: r.datasetId,
      datasetName: r.datasetName,
      title: r.title,
      subtitle: r.subtitle,
      author: r.author,
      createdAt: r.createdAt,
      format: r.format
    }));
  }

  /**
   * Get report by ID
   * @param {string} reportId 
   */
  getReport(reportId) {
    const report = this.reports.get(reportId);
    if (!report) {
      throw new Error(`Report "${reportId}" not found.`);
    }
    return report.model;
  }

  /**
   * Delete report by ID
   * @param {string} reportId 
   */
  deleteReport(reportId) {
    if (!this.reports.has(reportId)) {
      throw new Error(`Report "${reportId}" not found.`);
    }
    this.reports.delete(reportId);
    return true;
  }

  /**
   * Generate PDF Stream/Buffer using PDFKit
   * @param {object} reportModel 
   */
  generatePdfBuffer(reportModel) {
    return new Promise((resolve, reject) => {
      try {
        const doc = new PDFDocument({
          margin: 40,
          size: 'A4',
          bufferPages: true,
          info: {
            Title: reportModel.title,
            Author: reportModel.author,
            Subject: reportModel.subtitle,
            Keywords: 'ASTRAM, AI, Data Analysis, Report',
            CreationDate: new Date()
          }
        });

        const buffers = [];
        doc.on('data', buffers.push.bind(buffers));
        doc.on('end', () => {
          const pdfData = Buffer.concat(buffers);
          resolve(pdfData);
        });
        doc.on('error', (err) => reject(err));

        const primaryColor = '#0F172A'; // Slate 900
        const accentColor = '#0284C7';  // Sky 600
        const darkTextColor = '#1E293B'; // Slate 800
        const mutedTextColor = '#64748B'; // Slate 500
        const lightBg = '#F8FAFC'; // Slate 50
        const borderColor = '#E2E8F0'; // Slate 200

        // Helpers
        const drawSectionHeader = (title, iconText = '') => {
          if (doc.y > 680) doc.addPage();
          doc.moveDown(1.2);
          const startY = doc.y;
          doc.rect(40, startY, 4, 18).fill(accentColor);
          doc.fillColor(primaryColor)
             .fontSize(14)
             .font('Helvetica-Bold')
             .text(title, 50, startY + 2);
          doc.moveDown(0.6);
        };

        const drawSubHeader = (text) => {
          doc.fillColor(primaryColor)
             .fontSize(11)
             .font('Helvetica-Bold')
             .text(text, 40);
          doc.moveDown(0.3);
        };

        // --- COVER / HEADER ---
        doc.rect(40, 40, 515, 80).fill(lightBg);
        doc.rect(40, 40, 515, 80).stroke(borderColor);
        doc.rect(40, 40, 6, 80).fill(accentColor);

        doc.fillColor(accentColor).fontSize(10).font('Helvetica-Bold').text('ASTRAM AI  •  AUTONOMOUS DATA REPORT', 56, 52);
        doc.fillColor(primaryColor).fontSize(18).font('Helvetica-Bold').text(reportModel.title, 56, 68);
        doc.fillColor(mutedTextColor).fontSize(9).font('Helvetica').text(reportModel.subtitle, 56, 92);

        // Metadata badges
        const metaY = 130;
        doc.fontSize(8).fillColor(mutedTextColor).font('Helvetica');
        doc.text(`Dataset: ${reportModel.datasetOverview.filename}`, 40, metaY);
        doc.text(`Author: ${reportModel.author}`, 220, metaY);
        doc.text(`Generated: ${reportModel.date}`, 400, metaY);

        doc.moveTo(40, 146).lineTo(555, 146).strokeColor(borderColor).stroke();
        doc.y = 156;

        // 1. Executive Summary
        if (reportModel.sectionsConfig.executiveSummary && reportModel.executiveSummary) {
          drawSectionHeader('1. Executive Summary');
          doc.fontSize(9.5).font('Helvetica').fillColor(darkTextColor).text(reportModel.executiveSummary.overviewText, { align: 'justify', lineGap: 3 });
          doc.moveDown(0.5);

          doc.fillColor(primaryColor).fontSize(9.5).font('Helvetica-Bold').text('Key Analytical Highlights:');
          doc.moveDown(0.3);
          for (const finding of reportModel.executiveSummary.keyFindings) {
            doc.fontSize(8.5).font('Helvetica').fillColor(darkTextColor).text(`•  ${finding}`, { indent: 10, lineGap: 2 });
          }
        }

        // 2. Dataset Overview
        if (reportModel.sectionsConfig.datasetOverview && reportModel.datasetOverview) {
          drawSectionHeader('2. Dataset Overview');
          
          const ov = reportModel.datasetOverview;
          const tableTop = doc.y;
          const colWidth = 125;

          // 4 summary boxes
          const boxes = [
            { label: 'Total Records', val: ov.rowCount.toLocaleString() },
            { label: 'Total Attributes', val: `${ov.columnCount} columns` },
            { label: 'Numeric Fields', val: `${ov.numericCount} detected` },
            { label: 'Categorical / Dates', val: `${ov.categoricalCount} cat / ${ov.dateCount} date` }
          ];

          boxes.forEach((b, idx) => {
            const bx = 40 + idx * (colWidth + 4);
            doc.rect(bx, tableTop, colWidth, 42).fill(lightBg);
            doc.rect(bx, tableTop, colWidth, 42).stroke(borderColor);
            doc.fillColor(mutedTextColor).fontSize(7.5).font('Helvetica').text(b.label, bx + 6, tableTop + 6);
            doc.fillColor(primaryColor).fontSize(11).font('Helvetica-Bold').text(b.val, bx + 6, tableTop + 20);
          });

          doc.y = tableTop + 52;
          doc.moveDown(0.3);

          // Columns schema table
          drawSubHeader('Detected Schema Attributes:');
          let colTableY = doc.y;
          doc.rect(40, colTableY, 515, 18).fill('#EEF2F6');
          doc.fillColor(primaryColor).fontSize(8).font('Helvetica-Bold');
          doc.text('Column Name', 46, colTableY + 5);
          doc.text('Inferred Type', 200, colTableY + 5);
          doc.text('Sample Values', 320, colTableY + 5);
          colTableY += 18;

          for (const col of ov.columns.slice(0, 12)) {
            if (colTableY > 730) {
              doc.addPage();
              colTableY = 40;
            }
            doc.rect(40, colTableY, 515, 16).strokeColor(borderColor).stroke();
            doc.fillColor(darkTextColor).fontSize(8).font('Helvetica');
            doc.text(col.name, 46, colTableY + 4);
            doc.fillColor(accentColor).font('Helvetica-Bold').text((col.type || col.inferredType || 'text').toUpperCase(), 200, colTableY + 4);
            doc.fillColor(mutedTextColor).font('Helvetica').text(col.sampleValues ? col.sampleValues.slice(0, 3).join(', ') : (col.samples ? col.samples.slice(0, 3).join(', ') : 'N/A'), 320, colTableY + 4, { width: 225, lineBreak: false });
            colTableY += 16;
          }
          doc.y = colTableY + 6;
        }

        // 3. Key Metrics & Data Quality
        if (reportModel.sectionsConfig.dataQuality && reportModel.dataQuality) {
          drawSectionHeader('3. Data Quality & Reliability Audit');
          const dq = reportModel.dataQuality;

          const dqTop = doc.y;
          const dqBoxes = [
            { label: 'Completeness', val: `${dq.completeness}%` },
            { label: 'Missing Cells', val: `${dq.missingCells.toLocaleString()} (${reportModel.keyMetrics.missingPercentage}%)` },
            { label: 'Duplicate Rows', val: `${dq.duplicateRows} (${reportModel.keyMetrics.duplicatePercentage}%)` },
            { label: 'Invalid / Errors', val: `${dq.invalidValues} issues` }
          ];

          dqBoxes.forEach((b, idx) => {
            const bx = 40 + idx * (125 + 4);
            doc.rect(bx, dqTop, 125, 42).fill(lightBg);
            doc.rect(bx, dqTop, 125, 42).stroke(borderColor);
            doc.fillColor(mutedTextColor).fontSize(7.5).font('Helvetica').text(b.label, bx + 6, dqTop + 6);
            doc.fillColor(primaryColor).fontSize(11).font('Helvetica-Bold').text(b.val, bx + 6, dqTop + 20);
          });
          doc.y = dqTop + 52;
          doc.moveDown(0.3);

          if (reportModel.keyMetrics.dynamicKPIs && reportModel.keyMetrics.dynamicKPIs.length > 0) {
            drawSubHeader('Dynamic Metric Aggregates:');
            let kpiY = doc.y;
            reportModel.keyMetrics.dynamicKPIs.forEach((kpi, i) => {
              const kx = 40 + (i % 3) * 172;
              const ky = kpiY + Math.floor(i / 3) * 36;
              doc.rect(kx, ky, 166, 30).fill('#F1F5F9');
              doc.rect(kx, ky, 166, 30).stroke(borderColor);
              doc.fillColor(mutedTextColor).fontSize(7).font('Helvetica').text(kpi.label, kx + 6, ky + 4);
              doc.fillColor(primaryColor).fontSize(10).font('Helvetica-Bold').text(kpi.value, kx + 6, ky + 15);
            });
            doc.y = kpiY + Math.ceil(reportModel.keyMetrics.dynamicKPIs.length / 3) * 36 + 10;
          }
        }

        // 4. Statistical Analysis
        if (reportModel.sectionsConfig.statisticalAnalysis && reportModel.statisticalAnalysis.length > 0) {
          drawSectionHeader('4. Descriptive Statistics (Numeric Distributions)');
          let statY = doc.y;
          doc.rect(40, statY, 515, 18).fill('#EEF2F6');
          doc.fillColor(primaryColor).fontSize(7.5).font('Helvetica-Bold');
          doc.text('Column', 46, statY + 5);
          doc.text('Mean', 140, statY + 5);
          doc.text('Median', 200, statY + 5);
          doc.text('Std Dev', 260, statY + 5);
          doc.text('Min', 320, statY + 5);
          doc.text('Max', 380, statY + 5);
          doc.text('Sum', 440, statY + 5);
          statY += 18;

          for (const s of reportModel.statisticalAnalysis) {
            if (statY > 730) {
              doc.addPage();
              statY = 40;
            }
            doc.rect(40, statY, 515, 16).strokeColor(borderColor).stroke();
            doc.fillColor(darkTextColor).fontSize(7.5).font('Helvetica');
            doc.text(s.column, 46, statY + 4);
            doc.text(s.mean.toLocaleString(), 140, statY + 4);
            doc.text(s.median.toLocaleString(), 200, statY + 4);
            doc.text(s.stdDev.toLocaleString(), 260, statY + 4);
            doc.text(s.min.toLocaleString(), 320, statY + 4);
            doc.text(s.max.toLocaleString(), 380, statY + 4);
            doc.text(s.sum.toLocaleString(), 440, statY + 4);
            statY += 16;
          }
          doc.y = statY + 6;
        }

        // 5. Visual Analytics / Charts Summary
        if (reportModel.sectionsConfig.charts && reportModel.charts && reportModel.charts.length > 0) {
          drawSectionHeader('5. Visual Analytics Highlights');
          for (const chart of reportModel.charts) {
            if (doc.y > 660) doc.addPage();
            drawSubHeader(`Visual Slice: ${chart.title || chart.key}`);
            doc.fontSize(8).fillColor(mutedTextColor).font('Helvetica').text(chart.subtitle || '', 40);
            doc.moveDown(0.3);

            // Render vector mini-bars for categories or time points
            if (chart.data && chart.data.length > 0) {
              let chartY = doc.y;
              const maxVal = Math.max(...chart.data.map(d => d.value || d.count || d.y || 1));
              const slice = chart.data.slice(0, 6);

              slice.forEach(pt => {
                if (chartY > 730) {
                  doc.addPage();
                  chartY = 40;
                }
                const label = String(pt.date || pt.category || pt.bin || `${pt.x}, ${pt.y}`);
                const val = pt.value !== undefined ? pt.value : (pt.count !== undefined ? pt.count : pt.y);
                const barWidth = Math.max(4, Math.min(260, (val / maxVal) * 260));

                doc.fillColor(darkTextColor).fontSize(7.5).font('Helvetica').text(label, 40, chartY + 2, { width: 130, lineBreak: false });
                doc.rect(175, chartY + 1, barWidth, 10).fill('#38BDF8');
                doc.fillColor(primaryColor).fontSize(7.5).font('Helvetica-Bold').text(Number(val).toLocaleString(), 185 + barWidth, chartY + 2);
                chartY += 14;
              });
              doc.y = chartY + 6;
            }
          }
        }

        // 6. Pearson Correlations
        if (reportModel.sectionsConfig.correlations && reportModel.correlations.length > 0) {
          drawSectionHeader('6. Pearson Correlation Matrix');
          doc.fontSize(8).fillColor(mutedTextColor).font('Helvetica').text('Note: Correlation indicates statistical association and does not establish causation.', 40);
          doc.moveDown(0.4);

          let corrY = doc.y;
          doc.rect(40, corrY, 515, 18).fill('#EEF2F6');
          doc.fillColor(primaryColor).fontSize(7.5).font('Helvetica-Bold');
          doc.text('Attribute A', 46, corrY + 5);
          doc.text('Attribute B', 180, corrY + 5);
          doc.text('Coefficient (r)', 300, corrY + 5);
          doc.text('Strength & Direction', 420, corrY + 5);
          corrY += 18;

          for (const c of reportModel.correlations.slice(0, 10)) {
            if (corrY > 730) {
              doc.addPage();
              corrY = 40;
            }
            doc.rect(40, corrY, 515, 16).strokeColor(borderColor).stroke();
            doc.fillColor(darkTextColor).fontSize(7.5).font('Helvetica');
            doc.text(c.col1, 46, corrY + 4);
            doc.text(c.col2, 180, corrY + 4);
            doc.fillColor(accentColor).font('Helvetica-Bold').text(c.correlation.toString(), 300, corrY + 4);
            doc.fillColor(darkTextColor).font('Helvetica').text(`${c.strength} (${c.direction})`, 420, corrY + 4);
            corrY += 16;
          }
          doc.y = corrY + 6;
        }

        // 7. Potential Outliers
        if (reportModel.sectionsConfig.potentialOutliers && reportModel.potentialOutliers.length > 0) {
          drawSectionHeader('7. Potential Outlier Detection (Tukey IQR)');
          doc.fontSize(8).fillColor(mutedTextColor).font('Helvetica').text('Potential outliers are statistical observations beyond 1.5×IQR. They are not necessarily errors.', 40);
          doc.moveDown(0.4);

          let outY = doc.y;
          doc.rect(40, outY, 515, 18).fill('#EEF2F6');
          doc.fillColor(primaryColor).fontSize(7.5).font('Helvetica-Bold');
          doc.text('Column', 46, outY + 5);
          doc.text('Outliers', 150, outY + 5);
          doc.text('Share %', 210, outY + 5);
          doc.text('Lower Bound', 280, outY + 5);
          doc.text('Upper Bound', 370, outY + 5);
          doc.text('IQR', 460, outY + 5);
          outY += 18;

          for (const o of reportModel.potentialOutliers) {
            if (outY > 730) {
              doc.addPage();
              outY = 40;
            }
            doc.rect(40, outY, 515, 16).strokeColor(borderColor).stroke();
            doc.fillColor(darkTextColor).fontSize(7.5).font('Helvetica');
            doc.text(o.column, 46, outY + 4);
            doc.text(o.count.toString(), 150, outY + 4);
            doc.text(`${o.percentage}%`, 210, outY + 4);
            doc.text(o.lowerBound.toLocaleString(), 280, outY + 4);
            doc.text(o.upperBound.toLocaleString(), 370, outY + 4);
            doc.text(o.iqr.toLocaleString(), 460, outY + 4);
            outY += 16;
          }
          doc.y = outY + 6;
        }

        // 8. AI Insights Hub
        if (reportModel.sectionsConfig.aiInsights && reportModel.aiInsights.length > 0) {
          drawSectionHeader('8. ASTRAM AI Synthesized Insights');
          for (const ins of reportModel.aiInsights.slice(0, 10)) {
            if (doc.y > 690) doc.addPage();
            const cardY = doc.y;
            doc.rect(40, cardY, 515, 34).fill(lightBg);
            doc.rect(40, cardY, 515, 34).stroke(borderColor);

            const sevColor = ins.severity === 'warning' ? '#F59E0B' : (ins.severity === 'notice' ? '#6366F1' : '#0284C7');
            doc.rect(40, cardY, 3, 34).fill(sevColor);

            doc.fillColor(sevColor).fontSize(7.5).font('Helvetica-Bold').text(`[${ins.category.toUpperCase()}]  •  ${ins.severity.toUpperCase()}`, 48, cardY + 5);
            doc.fillColor(primaryColor).fontSize(8.5).font('Helvetica-Bold').text(ins.title, 200, cardY + 5);
            doc.fillColor(darkTextColor).fontSize(8).font('Helvetica').text(ins.description, 48, cardY + 18, { width: 500, lineBreak: false });
            doc.y = cardY + 40;
          }
        }

        // 9. Methodology
        if (reportModel.sectionsConfig.methodology && reportModel.methodology) {
          drawSectionHeader('9. Analytical Methodology & Standards');
          const m = reportModel.methodology;
          doc.fontSize(8).font('Helvetica').fillColor(darkTextColor);
          doc.text(`• Ingestion: ${m.ingestion}`, { lineGap: 3 });
          doc.text(`• Classification: ${m.typeDetection}`, { lineGap: 3 });
          doc.text(`• Statistics: ${m.statistics}`, { lineGap: 3 });
          doc.text(`• Outliers: ${m.outliers}`, { lineGap: 3 });
          doc.text(`• Correlations: ${m.correlations}`, { lineGap: 3 });
        }

        // --- PAGE NUMBERING & FOOTERS ---
        const pageCount = doc.bufferedPageRange().count;
        for (let i = 0; i < pageCount; i++) {
          doc.switchToPage(i);
          doc.moveTo(40, 800).lineTo(555, 800).strokeColor(borderColor).stroke();
          doc.fontSize(7.5).font('Helvetica').fillColor(mutedTextColor);
          doc.text('ASTRAM AI  •  Autonomous Data Analysis & Reporting System', 40, 806);
          doc.text(`Page ${i + 1} of ${pageCount}`, 500, 806);
        }

        doc.end();
      } catch (err) {
        reject(err);
      }
    });
  }
}

module.exports = new ReportService();
