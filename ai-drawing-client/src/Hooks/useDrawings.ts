
export const useDrawings = (userId: string) => {
  const [drawings, setDrawings] = useState<Drawing[]>([]);
  const [selectedIndex, setSelectedIndex] = useState<number>(0);
  const [drawingsLoaded, setDrawingsLoaded] = useState(false);

  useEffect(() => {
    const fetchDrawings = async () => {
      try {
        const loaded = await loadUserDrawings(userId);
        setDrawings(loaded);
        setDrawingsLoaded(true);
      } catch (err) {
        alert('שגיאה בטעינת ציורים קיימים');
      }
    };
    fetchDrawings();
  }, [userId]);

  const handleNewDrawing = useCallback(() => {
    const newDrawing: Drawing = {
      id: '',
      userEmail: userId,
      title: `ציור ${drawings.length + 1}`,
      prompt: '',
      commands: [],
      messages: []
    };
    setDrawings(prev => {
      const updated = [...prev, newDrawing];
      setSelectedIndex(updated.length - 1);
      return updated;
    });
  }, [drawings.length, userId]);

  
  const handleSave = useCallback(async () => {
    try {
      await saveDrawing(drawings[selectedIndex]);
      alert('הציור נשמר!');
      const reloaded = await loadUserDrawings(userId);
      setDrawings(reloaded);
      const newIndex = reloaded.findIndex(d => d.id === drawings[selectedIndex].id);
      setSelectedIndex(newIndex !== -1 ? newIndex : 0);
    } catch (err) {
      alert('שגיאה בשמירה: ' + err);
    }
  }, [drawings, selectedIndex, userId]);

  return {
    drawings,
    setDrawings,
    selectedIndex,
    setSelectedIndex,
    drawingsLoaded,
    handleNewDrawing,
    handleSave
  };
};


import {  useEffect, useState } from 'react';

export const useDrawingHistory = (
  currentCommands: DrawingCommand[],
  update: (cmds: DrawingCommand[]) => void
) => {
  const [history, setHistory] = useState<DrawingCommand[][]>([]);
  const [future, setFuture] = useState<DrawingCommand[][]>([]);

  const handleUndo = useCallback(() => {
    if (!history.length) return;
    const previous = history[history.length - 1];
    setHistory(prev => prev.slice(0, -1));
    setFuture(prev => [currentCommands, ...prev]);
    update(previous);
  }, [history, currentCommands, update]);

  const handleRedo = useCallback(() => {
    if (!future.length) return;
    const next = future[0];
    setFuture(prev => prev.slice(1));
    setHistory(prev => [...prev, currentCommands]);
    update(next);
  }, [future, currentCommands, update]);

  const handleClear = useCallback(() => {
    setHistory(prev => [...prev, currentCommands]);
    setFuture([]);
    update([]);
  }, [currentCommands, update]);

  return { handleUndo, handleRedo, handleClear };
};


import { useCallback } from 'react';
import { Drawing } from '../Types/Drawing';
import { DrawingCommand } from '../Types/DrawingCommand';
import { Message } from '../Types/Message';
import { generateDrawingCommands } from '../api/promptApi';
import { loadUserDrawings, saveDrawing } from '../api/drawingApi';

export const useChatDrawing = (
  currentCommands: DrawingCommand[],
  currentMessages: Message[],
  drawingId: string,
  update: (commands: DrawingCommand[], messages?: Message[]) => void,
  pushHistory: (commands: DrawingCommand[]) => void,
  resetFuture: () => void,
  setMessageIdCounter: React.Dispatch<React.SetStateAction<number>>,
  messageIdCounter: number,
  canvasDimensions: { width: number; height: number }

) => {
  const handleSend = useCallback(
    async (text: string) => {
      const newUserMsg: Message = { id: messageIdCounter, text, sender: 'user', drawingId };
      const newMessages = [...currentMessages, newUserMsg];
      update(currentCommands, newMessages);
      setMessageIdCounter(prev => prev + 1);

      try {
        const commandsFromModel = await generateDrawingCommands(text, currentCommands, canvasDimensions.width, canvasDimensions.height);
        const updatedCommands = [...currentCommands];

        commandsFromModel?.forEach(cmd => {
          const index = updatedCommands.findIndex(c => c.id === cmd.id);
          if (cmd.type === 'delete') {
            if (index !== -1) updatedCommands.splice(index, 1);
          } else {
            if (index !== -1) updatedCommands[index] = { ...updatedCommands[index], ...cmd };
            else updatedCommands.push(cmd);
          }
        });

        const aiMsg: Message = {
          id: messageIdCounter + 1,
          text: 'הציור עודכן בהצלחה.',
          sender: 'ai',
          drawingId,
        };

        setMessageIdCounter(prev => prev + 1);
        pushHistory(currentCommands);
        resetFuture();
        update(updatedCommands, [...newMessages, aiMsg]);
      } catch (err) {
        const errorMsg: Message = {
          id: messageIdCounter + 1,
          text: `שגיאה ביצירת ציור: ${err instanceof Error ? err.message : String(err)}.`,
          sender: 'ai',
          drawingId,
        };
        setMessageIdCounter(prev => prev + 1);
        update(currentCommands, [...newMessages, errorMsg]);
      }
    },
    [currentCommands, currentMessages, drawingId, update, pushHistory, resetFuture, messageIdCounter, setMessageIdCounter]
  );

  return { handleSend };
};
