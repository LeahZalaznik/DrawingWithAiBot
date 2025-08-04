import { Typography, Paper, Box } from '@mui/material';
import { Message } from '../../Types/Message';
import { MessageList } from '../MessageList/MessageList';
import { MessageInput } from '../MessageInput/MessageInput';
import { DrawingCommand } from '../../Types/DrawingCommand';
import './Chat.css';

type Props = {
  messages: Message[];
  onSend: (text: string) => void;
  shapes: DrawingCommand[];
};

export const ChatWindow = ({ messages, onSend, shapes }: Props) => {
  return (
    <Paper className="chat-window">
      <Typography variant="h6" className="chat-header">
        💬 הצ'אט שלך עם הבוט
      </Typography>

      <Box className="chat-messages">
        <MessageList messages={messages} />
      </Box>

      <MessageInput onSend={onSend} disabled={false} />
    </Paper>
  );
};
