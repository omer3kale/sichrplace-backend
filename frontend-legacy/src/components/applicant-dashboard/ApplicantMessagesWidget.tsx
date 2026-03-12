import type { ApplicantMessage } from '../../data/applicantMessages';

interface Props {
  messages: ApplicantMessage[];
}

export default function ApplicantMessagesWidget({ messages }: Props) {
  return (
    <div className="dashboard-section messages-section">
      <h2><i className="fa fa-comments"></i> Messages</h2>
      <ul className="messages-list">
        {messages.map((msg) => (
          <li key={msg.id} className={`message-item${msg.isRead ? '' : ' unread'}`}>
            <div className="message-item-header">
              <span className="message-sender">{msg.senderName}</span>
              <span className="message-time">{msg.createdAt.slice(0, 10)}</span>
              {!msg.isRead && <span className="unread-dot"></span>}
            </div>
            <p className="message-preview">{msg.content}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
