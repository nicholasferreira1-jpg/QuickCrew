import { useEffect, useState } from 'react';
import AuthForm from './components/AuthForm';
import PostJobForm from './components/PostJobForm';
import JobList from './components/Joblist';
import { fetchJobs, fetchMyJobs, fetchCurrentUser, getToken, saveToken, clearToken } from './services/api';
import './App.css';
import CompanySearch from './components/CompanySearch';
import NotificationBell from './components/NotificationBell';
import { connectSocket } from './services/socket';

function App() {
    const [user, setUser] = useState(null);
    const [isCheckingSession, setIsCheckingSession] = useState(true);
    const [jobs, setJobs] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [loadError, setLoadError] = useState('');
    const [socket, setSocket] = useState(null);

    const isOwner = user?.role === 'owner';

    function signOut() {
        clearToken();
        setUser(null);
        setJobs([]);
    }

    async function loadJobs(currentUser = user) {
        if (!currentUser) {
            return;
        }

        setIsLoading(true);
        try {
            setLoadError('');
            setJobs(currentUser.role === 'owner' ? await fetchMyJobs() : await fetchJobs());
        } catch (error) {
            if (error.status === 401) {
                signOut();
                return;
            }
            setLoadError('Could not load jobs. Is the server running?');
        } finally {
            setIsLoading(false);
        }
    }

    function handleSignedIn({ token, user: signedInUser }) {
        saveToken(token);
        setUser(signedInUser);
        loadJobs(signedInUser);
    }

    // On page load, use a saved token to keep the user signed in after a refresh
    useEffect(() => {
        async function restoreSession() {
            if (!getToken()) {
                setIsCheckingSession(false);
                return;
            }

            try {
                const { user: savedUser } = await fetchCurrentUser();
                setUser(savedUser);
                loadJobs(savedUser);
            } catch (error) {
                clearToken();
            } finally {
                setIsCheckingSession(false);
            }
        }

        restoreSession();
    }, []);

    useEffect(() => {
        if (!user) {
            return;
        }

        const newSocket = connectSocket();
        newSocket.on('jobs_changed', () => loadJobs(user));
        setSocket(newSocket);

        return () => {
            newSocket.disconnect();
            setSocket(null);
        };
    }, [user]);

    if (isCheckingSession) {
        return <main className="app"><p>Loading...</p></main>;
    }

    if (!user) {
        return (
            <main className="app">
                <header className="app-header">
                    <h1 className="brand">QuickCrew</h1>
                </header>
                <p className="auth-tagline">Post a job. The first workers to claim it get the spots, and you approve who works.</p>
                <AuthForm onSignedIn={handleSignedIn} />
            </main>
        );
    }

    return (
        <main className="app">
            <header className="app-header">
                <h1 className="brand">QuickCrew</h1>
                <div className="user-menu">
                    <NotificationBell key={user.id} socket={socket} />
                    <div className="user-info">
                        <span className="user-name">{user.name}</span>
                        <span className="user-role">{isOwner ? user.business?.name : 'Worker'}</span>
                    </div>
                    <button className="link-btn" onClick={signOut}>Sign out</button>
                </div>
            </header>

            {isOwner && <PostJobForm onJobPosted={() => loadJobs()} />}
            {!isOwner && <CompanySearch />}
            <section>
                <h2>{isOwner ? 'Your Jobs' : 'Open Jobs'}</h2>

                {isLoading && jobs.length === 0 && <p>Loading jobs...</p>}
                {loadError && <p className="error-message">{loadError}</p>}
                {!loadError && !(isLoading && jobs.length === 0) && (
                    <JobList jobs={jobs} user={user} onChange={() => loadJobs()} />
                )}
            </section>
        </main>
    );
}

export default App;