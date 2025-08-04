import { useState, useCallback, useEffect } from 'react';
import { Box, Paper } from '@mui/material';
import { DrawingCommand } from '../../Types/DrawingCommand';
import { Message } from '../../Types/Message';
import { Drawing } from '../../Types/Drawing';
import { generateDrawingCommands } from '../../api/promptApi';
import { loadUserDrawings, saveDrawing } from '../../api/drawingApi';
import { DrawingControls } from '../DrawingControl/DrawingControls';
import Canvas from '../Canvas/Canvas';
import { ChatWindow } from '../Chat/Chat';
import './Main.css';

type Props = { userId: string };

export const Main = ({ userId }: Props) => {
  const [drawings, setDrawings] = useState<Drawing[]>([]);
  const [selectedIndex, setSelectedIndex] = useState<number>(0);
  const [history, setHistory] = useState<DrawingCommand[][]>([]);
  const [future, setFuture] = useState<DrawingCommand[][]>([]);
  const [messageIdCounter, setMessageIdCounter] = useState<number>(1);
  const currentDrawing = drawings[selectedIndex];
  const currentCommands = currentDrawing?.commands || [];
  const currentMessages = currentDrawing?.messages || [];
  const [drawingsLoaded, setDrawingsLoaded] = useState(false);
  const [canvasDimensions, setCanvasDimensions] = useState({ width: 800, height: 600 });

  useEffect(() => {
    const fetchDrawings = async () => {
      try {
        const data = await loadUserDrawings(userId);
        setDrawings(data.length ? data : []);
        setDrawingsLoaded(true);
      } catch (err) {
        alert("שגיאה בטעינת ציורים קיימים: ");
      }
    };
    fetchDrawings();
  }, [userId]);

  useEffect(() => {
    if (drawingsLoaded) {
      handleNewDrawing();
    }
  }, [drawingsLoaded]);

  const handleCanvasResize = useCallback((width: number, height: number) => {
    setCanvasDimensions({ width, height });
  }, []);

  const updateCurrentDrawing = useCallback(
    (updatedCommands: DrawingCommand[], updatedMessages?: Message[]) => {
      setDrawings(prev => {
        const updated = [...prev];
        updated[selectedIndex] = {
          ...updated[selectedIndex],
          commands: updatedCommands,
          messages: updatedMessages ?? updated[selectedIndex].messages,
        };
        return updated;
      });
    },
    [selectedIndex]
  );
  const handleSend = useCallback(
    async (text: string) => {
      const drawingId = currentDrawing?.id || '';
      const newUserMsg: Message = { id: messageIdCounter, text, sender: 'user', drawingId };

      const newMessages = [...currentMessages, newUserMsg];
      updateCurrentDrawing(currentCommands, newMessages);

      setMessageIdCounter(prev => prev + 1);

      try {
        const commandsFromModel = await generateDrawingCommands(
          text,
          currentCommands,
          canvasDimensions.width, 
          canvasDimensions.height 
        );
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
        setHistory(prev => [...prev, currentCommands]);
        setFuture([]);
        updateCurrentDrawing(updatedCommands, [...newMessages, aiMsg]);

      } catch (err) {
        const errorMsg: Message = {
          id: messageIdCounter + 1,
          text: `שגיאה ביצירת ציור: ${err instanceof Error ? err.message : String(err)}.`,
          sender: 'ai',
          drawingId,
        };
        setMessageIdCounter(prev => prev + 1);
        updateCurrentDrawing(currentCommands, [...newMessages, errorMsg]);
      }
    },
    [currentDrawing, currentCommands, currentMessages, messageIdCounter, updateCurrentDrawing]
  );
  const handleUndo = useCallback(() => {
    if (!history.length) return;
    const previous = history[history.length - 1];
    setHistory(prev => prev.slice(0, -1));
    setFuture(prev => [currentCommands, ...prev]);
    updateCurrentDrawing(previous);
  }, [history, currentCommands, updateCurrentDrawing]);

  const handleRedo = useCallback(() => {
    if (!future.length) return;
    const next = future[0];
    setFuture(prev => prev.slice(1));
    setHistory(prev => [...prev, currentCommands]);
    updateCurrentDrawing(next);
  }, [future, currentCommands, updateCurrentDrawing]);

  const handleClear = useCallback(() => {
    setHistory(prev => [...prev, currentCommands]);
    setFuture([]);
    updateCurrentDrawing([]);
  }, [currentCommands, updateCurrentDrawing]);

  const handleNewDrawing = useCallback(() => {
    console.log("drawings.length:" + drawings.length)
    const newDrawing: Drawing = {
      id: "",
      userEmail: userId,
      title: `ציור ${drawings.length + 1}`,
      prompt: "",
      commands: [],
      messages: []
    };
    setDrawings(prev => {
      const updated = [...prev, newDrawing];
      setSelectedIndex(updated.length - 1);
      return updated;
    });
    setHistory([]);
    setFuture([]);
  }, [drawings.length, userId]);

  const handleSave = useCallback(async () => {
    try {
      await saveDrawing(drawings[selectedIndex]);
      alert("הציור נשמר!");
      const loaded = await loadUserDrawings(userId);
      setDrawings(loaded);
      const newIndex = loaded.findIndex(d => d.id === drawings[selectedIndex].id);
      setSelectedIndex(newIndex !== -1 ? newIndex : 0);
    } catch (err) {
      alert("שגיאה בשמירה: " + err);
    }
  }, [drawings, selectedIndex, userId]);

  const handleSelectDrawing = useCallback((index: number) => {
    setSelectedIndex(index);
    setHistory([]);
    setFuture([]);
  }, []);

  return (
    <Box className="main-container">
      <DrawingControls
        onUndo={handleUndo}
        onRedo={handleRedo}
        onClear={handleClear}
        onNew={handleNewDrawing}
        onSave={handleSave}
        drawings={drawings}
        selectedIndex={selectedIndex}
        onSelectDrawing={handleSelectDrawing}
      />
      <Paper className="main-paper">
        <Box className="chat-box">
          <ChatWindow
            messages={currentMessages}
            onSend={handleSend}
            shapes={currentCommands}
          />
        </Box>
        <Box className="canvas-box">
          <Canvas shapes={currentCommands} onDimensionsChange={handleCanvasResize} /> 
           </Box>
      </Paper>
    </Box>
  );
};
