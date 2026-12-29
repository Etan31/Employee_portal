import { useId } from 'react';
import { Headset, UserRound } from 'lucide-react';
import { PreviewFeedback } from './PreviewUI.jsx';
import './PublicTicketThread.css';

// Only requester-visible content is accepted here. Agent notes stay in the response preview.
export function PublicTicketThread({ description, messages = [], children }) {
  const conversationId = useId();
  return <>
    <section className="nx-public-ticket__description" aria-label="Original request">
      <h3>Original request</h3>
      <p>{description ?? 'Description unavailable.'}</p>
    </section>

    <section className="nx-public-ticket__conversation" aria-labelledby={conversationId}>
      <header className="nx-public-ticket__conversation-heading">
        <h3 id={conversationId}>Public conversation</h3>
        {children}
      </header>
      {messages.length ? (
        <ol className="nx-public-ticket__messages">
          {messages.map(message => {
            const SpeakerIcon = message.role === 'Support' ? Headset : UserRound;
            return (
              <li key={message.id}>
                <span className="nx-public-ticket__speaker-icon"><SpeakerIcon size={16} aria-hidden="true" /></span>
                <div>
                  <div className="nx-public-ticket__message-byline">
                    <strong>{message.speaker}</strong>
                    <span>{message.role}</span>
                    <time dateTime={message.dateTime}>{message.timeLabel}</time>
                  </div>
                  <p>{message.body}</p>
                </div>
              </li>
            );
          })}
        </ol>
      ) : (
        <PreviewFeedback title="No replies yet">Public messages for this sample ticket would appear here.</PreviewFeedback>
      )}
    </section>
  </>;
}
