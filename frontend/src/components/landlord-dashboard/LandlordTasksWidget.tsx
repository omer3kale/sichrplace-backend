import type { LandlordTask } from '../../data/landlordTasks';

interface Props {
  tasks: LandlordTask[];
}

export default function LandlordTasksWidget({ tasks }: Props) {
  return (
    <div className="landlord-widget">
      <div className="landlord-widget-header">
        <h2><i className="fa fa-tasks"></i> Pending Tasks</h2>
      </div>
      <div className="landlord-widget-body">
        <ul className="tasks-list">
          {tasks.map((task) => (
            <li key={task.id} className={`task-item${task.status === 'done' ? ' done' : ''}`}>
              <i className={task.status === 'done' ? 'fa fa-check-circle task-done-icon' : 'fa fa-circle task-open-icon'}></i>
              <span className="task-label">{task.label}</span>
              {task.dueDate && <span className="task-due">Due: {task.dueDate}</span>}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
