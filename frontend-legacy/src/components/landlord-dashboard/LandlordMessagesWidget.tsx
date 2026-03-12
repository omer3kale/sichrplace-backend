import type { LandlordMessage } from '../../data/landlordMessages';

interface Props {
  messages: LandlordMessage[];
}

export default function LandlordMessagesWidget({ messages }: Props) {
  return (
    <div className="landlord-widget">
      <div className="landlord-widget-header">
        <h2><i className="fa fa-comments"></i> Messages</h2>
      </div>
      <div className="landlord-widget-body">
        <ul className="landlord-messages-list">
          {messages.map((msg) => (
            <li key={msg.id} className={`landlord-message-item${msg.isRead ? '' : ' unread'}`}>
              <div className="landlord-message-header">
                <span className="landlord-message-sender">{msg.senderName}</span>
                <span className="landlord-message-time">{msg.createdAt.slice(0, 10)}</span>
                {!msg.isRead && <span className="unread-dot"></span>}
              </div>
              <p className="landlord-message-preview">{msg.content}</p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
