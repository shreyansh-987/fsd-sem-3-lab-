import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Bot, Cpu, AlertCircle, RefreshCw } from 'lucide-react';
import TaskInput from '../components/TaskInput';
import TaskPlan from '../components/TaskPlan';
import ToolExecutionLog from '../components/ToolExecutionLog';
import TaskResult from '../components/TaskResult';
import LoadingState from '../components/LoadingState';
import ErrorState from '../components/ErrorState';
import api from '../services/api';

export function Agent() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [prompt, setPrompt] = useState('');
  const [activeTask, setActiveTask] = useState(null);
  const [isRunning, setIsRunning] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);
  const [loadingTask, setLoadingTask] = useState(false);

  // Check URL params on mount
  useEffect(() => {
    const taskIdParam = searchParams.get('taskId');
    const taskParam = searchParams.get('task');
    const datasetParam = searchParams.get('dataset');
    const goalParam = searchParams.get('goal');

    if (taskIdParam) {
      loadTaskById(taskIdParam);
    } else if (taskParam) {
      setPrompt(taskParam);
      // Auto-trigger if passed from Overview command box
      runTaskLifecycle(taskParam);
    } else if (datasetParam) {
      setPrompt(`Analyze ${datasetParam} and detect key trends and anomalies.`);
    } else if (goalParam === 'anomalies') {
      setPrompt('Scan uploaded datasets for statistical outliers and unusual patterns.');
    }
  }, [searchParams]);

  const loadTaskById = async (id) => {
    setLoadingTask(true);
    setErrorMessage(null);
    try {
      const res = await api.getTaskById(id);
      if (res.task) {
        setActiveTask(res.task);
        setPrompt(res.task.userRequest || '');
      }
    } catch (err) {
      setErrorMessage(err.message || 'Failed to load task details');
    } finally {
      setLoadingTask(false);
    }
  };

  const runTaskLifecycle = async (taskText) => {
    const textToRun = (taskText || prompt).trim();
    if (!textToRun || isRunning) return;

    setIsRunning(true);
    setErrorMessage(null);

    try {
      // 1. Create task & generate plan via Task API
      const createRes = await api.createTask(textToRun);
      const createdTask = createRes.task;
      setActiveTask(createdTask);

      // 2. Execute plan steps through execution engine
      const executeRes = await api.executeTask(createdTask.id);
      setActiveTask(executeRes.task);
    } catch (err) {
      console.error('Task lifecycle error:', err);
      setErrorMessage(err.message || 'Error occurred while executing task');
      if (activeTask) {
        setActiveTask((prev) => prev ? { ...prev, status: 'failed', error: err.message } : null);
      }
    } finally {
      setIsRunning(false);
    }
  };

  const handleRunTask = (e) => {
    if (e) e.preventDefault();
    runTaskLifecycle(prompt);
  };

  const handleClear = () => {
    setPrompt('');
    setActiveTask(null);
    setErrorMessage(null);
    setSearchParams({});
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display font-bold text-2xl sm:text-3xl text-white tracking-tight flex items-center gap-3">
            <span className="w-9 h-9 rounded-2xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 shadow-glow-sm">
              <Bot className="w-5 h-5" />
            </span>
            AI Agent Studio
          </h2>
          <p className="text-slate-400 text-sm mt-1">
            Autonomous multi-stage task planning, dataset inspection, and statistical execution.
          </p>
        </div>

        <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900/80 border border-slate-800 text-xs text-slate-300 font-mono shadow-inner">
          <Cpu className="w-3.5 h-3.5 text-purple-400 animate-pulse" />
          <span>Execution Engine v2.0</span>
        </div>
      </div>

      {/* Task Input Box */}
      <TaskInput
        prompt={prompt}
        setPrompt={setPrompt}
        onRunTask={handleRunTask}
        isRunning={isRunning}
        onClear={handleClear}
      />

      {/* Error Alert if any */}
      {errorMessage && (
        <ErrorState
          title="Task Execution Alert"
          message={errorMessage}
          onRetry={handleRunTask}
        />
      )}

      {/* Loading Task View */}
      {loadingTask && (
        <LoadingState message="Retrieving task telemetry from engine..." />
      )}

      {/* Active Task Plan & Stepper */}
      {activeTask && (
        <div className="space-y-6 animate-slide-up">
          <TaskPlan
            plan={activeTask.plan}
            currentStep={activeTask.currentStep}
            status={activeTask.status}
          />

          {/* Collapsible Execution Log */}
          <ToolExecutionLog logs={activeTask.logs} />

          {/* Final Synthesized Result */}
          <TaskResult task={activeTask} />
        </div>
      )}
    </div>
  );
}

export default Agent;
