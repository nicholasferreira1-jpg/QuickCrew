import { useEffect, useState } from 'react';
import PostJobForm from './components/PostJobForm';
import JobList from './components/Joblist';
import { fetchJobs } from './services/api';
import './App.css'

function App() {
  const [jobs, setJobs] = useState(0)
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [workerName, setWorkerName] = useState('');

  const [role, setRole] = useState('worker');

  async function loadJobs() {
    try {
      setLoadError('');
      const data = await fetchJobs();
      setJobs(data);
    } catch (error) {
      setLoadError('Could not load jobs. Is the server runnning?');
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadJobs();

  }, []);
  return (
    <main className="app">
      <header className="app-header">

        <h1>QuickCrew</h1>

        <div className="role-switch">
          <label htmlFor="role">Viewing as</label>
          <select id="role" value={role} onChange={event => setRole(event.target.value)}>
            <option value="worker">Worker</option>
            <option value="owner">Business Owner</option>
          </select>
        </div>
      </header>
      {role === 'owner' && <PostJobForm onJobPosted={loadJobs} />}
      <section>
        <h2>{role === 'owner' ? 'Posted Jobs' : 'Open Jobs'}</h2>
        {role === 'worker' && (
          <div className='worker-name'>
            <label htmlFor='worker-name'>Claimimg as</label>
            <input
              id='worker-name'
              placeholder='Your name'
              value={workerName}
              onChange={event => setWorkerName(event.target.value)}
            />
          </div>
        )}

        {isLoading && <p>Loading jobs...</p>}
        {loadError && <p className="error-message">{loadError}</p>}
        {!isLoading && !loadError && (
          <JobList jobs={jobs} role={role} workerName={workerName} onClaimed={loadJobs} />)}
      </section>
    </main>
  )
}

export default App;
