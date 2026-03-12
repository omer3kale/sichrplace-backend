import type { ApplicantTask } from '../../data/applicantTasks';

interface Props {
  tasks: ApplicantTask[];
}

export default function ApplicantTasksWidget({ tasks }: Props) {
  return (
    <div className="dashboard-section tasks-section">
      <h2><i className="fa fa-tasks"></i> Pending Tasks</h2>
      <ul className="tasks-list">
        {tasks.map((task) => (
          <li key={task.id} className={`task-item${task.status === 'done' ? ' done' : ''}`}>
            <i className={task.status === 'done' ? 'fa fa-check-circle task-done-icon' : 'fa fa-circle task-open-icon'}></i>
            <span className="task-label">{task.label}</span>
            {task.dueDate && (
              <span className="task-due">Due: {task.dueDate}</span>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
