'use client';

import React from 'react';
import { Activity, AlertCircle, Clock, Cpu, Play, Users, Lock, Unlock, CheckCircle } from 'lucide-react';
import { TraceEvent } from '../lib/types';

interface TraceVisualizerProps {
  traces: TraceEvent[];
}

export const TraceVisualizer: React.FC<TraceVisualizerProps> = ({ traces }) => {
  if (traces.length === 0) {
    return null;
  }

  const getEventColor = (eventType: string) => {
    const colors: Record<string, string> = {
      'thread_create': 'bg-green-900/30 border-green-700',
      'thread_join': 'bg-purple-900/30 border-purple-700',
      'producer_action': 'bg-blue-900/30 border-blue-700',
      'consumer_action': 'bg-cyan-900/30 border-cyan-700',
      'philosopher_action': 'bg-yellow-900/30 border-yellow-700',
      'thinking': 'bg-indigo-900/30 border-indigo-700',
      'eating': 'bg-orange-900/30 border-orange-700',
      'waiting': 'bg-amber-900/30 border-amber-700',
      'sync_detected': 'bg-teal-900/30 border-teal-700',
      'condition_var': 'bg-pink-900/30 border-pink-700',
      'output': 'bg-gray-700 border-gray-600',
      'error': 'bg-red-900/30 border-red-700',
    };
    return colors[eventType] || 'bg-gray-700 border-gray-600';
  };

  const getEventIcon = (eventType: string) => {
    switch (eventType) {
      case 'thread_create': return <Users className="w-4 h-4 text-green-400" />;
      case 'thread_join': return <CheckCircle className="w-4 h-4 text-purple-400" />;
      case 'producer_action': return <Play className="w-4 h-4 text-blue-400" />;
      case 'consumer_action': return <Play className="w-4 h-4 text-cyan-400" />;
      case 'sync_detected': return <Lock className="w-4 h-4 text-teal-400" />;
      case 'condition_var': return <Unlock className="w-4 h-4 text-pink-400" />;
      case 'error': return <AlertCircle className="w-4 h-4 text-red-400" />;
      default: return <Activity className="w-4 h-4 text-gray-400" />;
    }
  };

  const getEventLabel = (eventType: string) => {
    const labels: Record<string, string> = {
      'thread_create': 'Thread Create',
      'thread_join': 'Thread Join',
      'producer_action': 'Producer',
      'consumer_action': 'Consumer',
      'philosopher_action': 'Philosopher',
      'thinking': 'Thinking',
      'eating': 'Eating',
      'waiting': 'Waiting',
      'sync_detected': 'Sync',
      'condition_var': 'Condition',
      'output': 'Output',
      'error': 'Error',
    };
    return labels[eventType] || eventType;
  };

  return (
    <div className="bg-gray-800 rounded-lg p-4">
      <h2 className="text-lg font-semibold mb-3 flex items-center gap-2">
        <Activity className="w-5 h-5 text-blue-500" />
        Execution Trace ({traces.length} events)
      </h2>

      <div className="space-y-2 max-h-96 overflow-auto">
        {traces.map((event, idx) => {
          const eventType = event.event_type || event.action || 'output';
          const timestamp = event.timestamp ?? event.time ?? idx;
          const threadId = event.thread_id ?? 0;
          const message = event.message || '';
          
          return (
            <div
              key={idx}
              className={`text-xs p-3 rounded border transition ${getEventColor(eventType)}`}
            >
              <div className="flex justify-between items-center mb-1.5">
                <div className="flex items-center gap-2">
                  <Clock className="w-3 h-3 text-gray-400" />
                  <span className="text-gray-400">T{timestamp}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Cpu className="w-3 h-3 text-blue-400" />
                  <span className="text-blue-400 font-semibold">Thread {threadId}</span>
                </div>
              </div>
              
              <div className="flex items-start gap-2 mt-2">
                {getEventIcon(eventType)}
                <div className="flex-1 min-w-0">
                  <span className="text-xs font-bold text-gray-300 uppercase">
                    {getEventLabel(eventType)}
                  </span>
                  {message && (
                    <div className="text-sm text-gray-200 mt-1">{message}</div>
                  )}
                  {event.data && (
                    <div className="text-xs text-gray-400 mt-1">
                      {Object.entries(event.data).map(([key, value]) => (
                        <span key={key} className="mr-2">
                          {key}: <span className="text-yellow-400">{String(value)}</span>
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
              
              {event.warning && (
                <div className="mt-2 text-red-400 flex items-center gap-1 bg-red-900/20 p-1.5 rounded">
                  <AlertCircle className="w-3 h-3 flex-shrink-0" />
                  <span className="font-semibold">{event.warning}</span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="mt-3 pt-3 border-t border-gray-700 text-xs text-gray-400">
        <div className="flex flex-wrap gap-3">
          <div className="flex items-center gap-1">
            <span className="w-2 h-2 bg-green-400 rounded-full"></span>
            <span>Thread Create</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="w-2 h-2 bg-blue-400 rounded-full"></span>
            <span>Producer</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="w-2 h-2 bg-cyan-400 rounded-full"></span>
            <span>Consumer</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="w-2 h-2 bg-teal-400 rounded-full"></span>
            <span>Sync</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="w-2 h-2 bg-purple-400 rounded-full"></span>
            <span>Join</span>
          </div>
        </div>
      </div>
    </div>
  );
};