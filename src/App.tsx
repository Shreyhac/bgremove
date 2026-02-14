import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import PermissionScreen from './components/PermissionScreen';
import CameraScreen from './components/CameraScreen';
import ProcessingScreen from './components/ProcessingScreen';
import PreviewScreen from './components/PreviewScreen';
import MatchResultScreen from './components/MatchResultScreen';
import Analytics from './pages/Analytics';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<PermissionScreen />} />
        <Route path="/camera" element={<CameraScreen />} />
        <Route path="/processing" element={<ProcessingScreen />} />
        <Route path="/preview" element={<PreviewScreen />} />
        <Route path="/result" element={<MatchResultScreen />} />
        <Route path="/analytics" element={<Analytics />} />
      </Routes>
    </Router>
  );
}

export default App;
