// src/App.jsx
import React, { useEffect, useState } from 'react';
import {
  ThemeProvider,
  createTheme,
  CssBaseline,
  AppBar,
  Toolbar,
  Typography,
  Container,
  Box,
  Tabs,
  Tab,
  Paper,
  Grid,
  TextField,
  IconButton,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Snackbar,
  Alert as MuiAlert,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  TableContainer,
} from '@mui/material';

import SendIcon from '@mui/icons-material/Send';
import HistoryIcon from '@mui/icons-material/History';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import LinkIcon from '@mui/icons-material/Link';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import CancelIcon from '@mui/icons-material/Cancel';
import TagIcon from '@mui/icons-material/Tag';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import CloseIcon from '@mui/icons-material/Close';

// API Configuration
const API_BASE_URL = 'http://localhost:8000';

const api = {
  generateQuiz: async (url) => {
    const response = await fetch(`${API_BASE_URL}/generate_quiz`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url }),
    });
    if (!response.ok) throw new Error('Failed to generate quiz');
    return response.json();
  },

  getHistory: async () => {
    const response = await fetch(`${API_BASE_URL}/history`);
    if (!response.ok) throw new Error('Failed to fetch history');
    return response.json();
  },

  getQuiz: async (id) => {
    const response = await fetch(`${API_BASE_URL}/quiz/${id}`);
    if (!response.ok) throw new Error('Failed to fetch quiz');
    return response.json();
  },
};

// Custom MUI theme (purple + indigo)
const theme = createTheme({
  palette: {
    primary: {
      main: '#6b21a8', // purple
    },
    secondary: {
      main: '#4338ca', // indigo
    },
    background: {
      default: '#f7f7fb',
      paper: '#ffffff',
    },
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          borderRadius: 12,
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          borderRadius: 12,
        },
      },
    },
  },
});

// Small utility components
const Alert = React.forwardRef(function Alert(props, ref) {
  return <MuiAlert elevation={6} ref={ref} variant="filled" {...props} />;
});

// QuizDisplay: renders quiz questions, handles selection, scoring
const QuizDisplay = ({ quizData, showAnswers = false }) => {
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [showResults, setShowResults] = useState(false);
  const [score, setScore] = useState(0);

  useEffect(() => {
    // reset when quiz changes
    setSelectedAnswers({});
    setShowResults(false);
    setScore(0);
  }, [quizData]);

  const handleAnswerSelect = (questionIndex, answer) => {
    if (showResults || showAnswers) return;
    setSelectedAnswers((prev) => ({ ...prev, [questionIndex]: answer }));
  };

  const handleSubmit = () => {
    const correct = quizData.questions.filter(
      (q, idx) => selectedAnswers[idx] === q.correct_answer
    ).length;
    setScore(correct);
    setShowResults(true);
  };

  const handleReset = () => {
    setSelectedAnswers({});
    setShowResults(false);
    setScore(0);
  };

  const difficultyColor = (difficulty) => {
    if (!difficulty) return 'default';
    if (difficulty.toLowerCase() === 'easy') return 'success';
    if (difficulty.toLowerCase() === 'medium') return 'warning';
    return 'error';
  };

  return (
    <Box sx={{ mt: 3 }}>
      <Paper sx={{ p: 3, mb: 3 }} elevation={3}>
        <Grid container spacing={2} alignItems="center">
          <Grid item>
            <EmojiEventsIcon color="primary" sx={{ fontSize: 44 }} />
          </Grid>
          <Grid item xs>
            <Typography variant="h4" component="h2" fontWeight={700}>
              {quizData.title}
            </Typography>
            {quizData.description && (
              <Typography variant="body1" color="text.secondary" sx={{ mt: 1 }}>
                {quizData.description}
              </Typography>
            )}
          </Grid>
        </Grid>
      </Paper>

      {showResults && (
        <Paper sx={{ p: 2, mb: 3 }} elevation={1}>
          <Grid container alignItems="center" spacing={2}>
            <Grid item>
              <EmojiEventsIcon color="secondary" sx={{ fontSize: 36 }} />
            </Grid>
            <Grid item xs>
              <Typography variant="h6">Your Score</Typography>
              <Typography variant="body1" sx={{ mt: 1 }}>
                You scored <strong>{score}</strong> out of <strong>{quizData.questions.length}</strong>
              </Typography>
              <Typography variant="subtitle1" sx={{ mt: 1, color: 'text.secondary' }}>
                {score === quizData.questions.length
                  ? '🎉 Perfect Score!'
                  : score >= Math.ceil(quizData.questions.length * 0.7)
                  ? '👏 Great Job!'
                  : '💪 Keep Practicing!'}
              </Typography>
            </Grid>
          </Grid>
        </Paper>
      )}

      {quizData.key_entities && quizData.key_entities.length > 0 && (
        <Paper sx={{ p: 2, mb: 3 }} elevation={1}>
          <Grid container spacing={1} alignItems="center">
            <Grid item>
              <TagIcon color="primary" />
            </Grid>
            <Grid item xs>
              <Typography variant="subtitle1" fontWeight={600}>
                Key Entities
              </Typography>
              <Box sx={{ mt: 1, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                {quizData.key_entities.map((entity, idx) => (
                  <Chip key={idx} label={entity} color="primary" variant="outlined" />
                ))}
              </Box>
            </Grid>
          </Grid>
        </Paper>
      )}

      <Paper sx={{ p: 2 }} elevation={0}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
          <InfoOutlinedIcon color="primary" />
          <Typography variant="h6" fontWeight={700}>
            Questions ({quizData.questions.length})
          </Typography>
        </Box>

        <Box sx={{ display: 'grid', gap: 2 }}>
          {quizData.questions.map((question, qIdx) => {
            const selected = selectedAnswers[qIdx];
            return (
              <Paper key={qIdx} sx={{ p: 2 }} variant="outlined">
                <Grid container spacing={2}>
                  <Grid item xs={12} md={9}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                      <Chip label={`Q${qIdx + 1}`} color="secondary" />
                      <Typography variant="subtitle1" fontWeight={600}>
                        {question.question}
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'grid', gap: 1 }}>
                      {question.options.map((opt, oIdx) => {
                        const isSelected = selected === opt;
                        const isCorrect = opt === question.correct_answer;
                        const revealCorrect = (showResults || showAnswers) && isCorrect;
                        const revealWrong = (showResults || showAnswers) && isSelected && !isCorrect;

                        return (
                          <Button
                            key={oIdx}
                            onClick={() => handleAnswerSelect(qIdx, opt)}
                            disabled={showResults || showAnswers}
                            variant={isSelected ? 'contained' : 'outlined'}
                            startIcon={revealCorrect ? <CheckCircleOutlineIcon /> : revealWrong ? <CancelIcon /> : null}
                            sx={{
                              justifyContent: 'flex-start',
                              textTransform: 'none',
                              borderRadius: 2,
                              bgcolor: revealCorrect ? 'success.light' : revealWrong ? 'error.light' : undefined,
                            }}
                          >
                            <Typography variant="body1" color="text.primary">
                              {opt}
                            </Typography>
                          </Button>
                        );
                      })}
                    </Box>
                  </Grid>

                  <Grid item xs={12} md={3}>
                    <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                      <Chip
                        label={(question.difficulty || 'N/A').toUpperCase()}
                        color={difficultyColor(question.difficulty)}
                        variant="filled"
                      />
                    </Box>
                    {(showResults || showAnswers) && (
                      <Box sx={{ mt: 2 }}>
                        <Typography variant="subtitle2" fontWeight={700}>
                          Explanation
                        </Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                          {question.explanation || 'No explanation provided.'}
                        </Typography>
                      </Box>
                    )}
                  </Grid>
                </Grid>
              </Paper>
            );
          })}
        </Box>

        {!showAnswers && (
          <Box sx={{ display: 'flex', justifyContent: 'center', gap: 2, mt: 3 }}>
            <Button
              variant="contained"
              color="primary"
              onClick={handleSubmit}
              startIcon={<EmojiEventsIcon />}
              disabled={Object.keys(selectedAnswers).length !== quizData.questions.length || showResults}
              size="large"
            >
              Submit Quiz
            </Button>

            {showResults && (
              <Button variant="outlined" color="secondary" onClick={handleReset} size="large">
                Try Again
              </Button>
            )}
          </Box>
        )}
      </Paper>

      {quizData.related_topics && quizData.related_topics.length > 0 && (
        <Paper sx={{ p: 2, mt: 3 }} elevation={1}>
          <Typography variant="h6" fontWeight={700} sx={{ mb: 1 }}>
            Related Topics to Explore
          </Typography>
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
            {quizData.related_topics.map((t, i) => (
              <Chip key={i} label={t} color="secondary" />
            ))}
          </Box>
        </Paper>
      )}
    </Box>
  );
};

// GenerateQuizTab component
const GenerateQuizTab = ({ onGenerated }) => {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [quizData, setQuizData] = useState(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'info' });

  const showSnackbar = (message, severity = 'info') => {
    setSnackbar({ open: true, message, severity });
  };
  const closeSnackbar = () => setSnackbar((s) => ({ ...s, open: false }));

  const handleGenerate = async () => {
    if (!url.trim()) {
      showSnackbar('Please enter a Wikipedia URL', 'error');
      return;
    }
    if (!url.includes('wikipedia.org')) {
      showSnackbar('Please enter a valid Wikipedia URL', 'error');
      return;
    }

    setLoading(true);
    setQuizData(null);

    try {
      const data = await api.generateQuiz(url);
      setQuizData(data);
      showSnackbar('Quiz generated successfully!', 'success');
      if (onGenerated) onGenerated();
    } catch (err) {
      console.error(err);
      showSnackbar('Failed to generate quiz. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box>
      <Paper sx={{ p: 3 }} elevation={2}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs>
            <TextField
              fullWidth
              placeholder="Enter Wikipedia URL (e.g., https://en.wikipedia.org/wiki/Artificial_intelligence)"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleGenerate()}
              InputProps={{
                startAdornment: (
                  <Box sx={{ display: 'flex', alignItems: 'center', pr: 1 }}>
                    <LinkIcon color="action" />
                  </Box>
                ),
              }}
            />
          </Grid>

          <Grid item>
            <Button
              variant="contained"
              color="primary"
              startIcon={<SendIcon />}
              onClick={handleGenerate}
              disabled={loading}
            >
              Generate
            </Button>
          </Grid>
        </Grid>
      </Paper>

      {loading && (
        <Paper sx={{ p: 6, mt: 3, textAlign: 'center' }} elevation={0}>
          <CircularProgress size={56} />
          <Typography variant="h6" sx={{ mt: 2 }}>
            Generating your quiz... This may take a moment.
          </Typography>
        </Paper>
      )}

      {quizData && !loading && (
        <Box sx={{ mt: 3 }}>
          <QuizDisplay quizData={quizData} />
        </Box>
      )}

      <Snackbar open={snackbar.open} autoHideDuration={4000} onClose={closeSnackbar}>
        <Alert onClose={closeSnackbar} severity={snackbar.severity}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

// HistoryTab component
const HistoryTab = () => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedQuiz, setSelectedQuiz] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogLoading, setDialogLoading] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'info' });

  useEffect(() => {
    fetchHistory();
  }, []);

  const showSnackbar = (message, severity = 'info') => {
    setSnackbar({ open: true, message, severity });
  };
  const closeSnackbar = () => setSnackbar((s) => ({ ...s, open: false }));

  const fetchHistory = async () => {
    setLoading(true);
    try {
      const data = await api.getHistory();
      setHistory(data);
    } catch (err) {
      console.error(err);
      showSnackbar('Failed to fetch history', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleViewQuiz = async (id) => {
    setDialogOpen(true);
    setDialogLoading(true);
    try {
      const data = await api.getQuiz(id);
      setSelectedQuiz(data);
    } catch (err) {
      console.error(err);
      showSnackbar('Failed to load quiz', 'error');
      setDialogOpen(false);
    } finally {
      setDialogLoading(false);
    }
  };

  return (
    <Box>
      <Paper sx={{ p: 2 }} elevation={2}>
        {loading ? (
          <Box sx={{ textAlign: 'center', p: 6 }}>
            <CircularProgress />
          </Box>
        ) : (
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow sx={{ background: 'linear-gradient(90deg,#6b21a8,#4338ca)', color: '#fff' }}>
                  <TableCell sx={{ color: '#fff', fontWeight: 700 }}>ID</TableCell>
                  <TableCell sx={{ color: '#fff', fontWeight: 700 }}>Title</TableCell>
                  <TableCell sx={{ color: '#fff', fontWeight: 700 }}>URL</TableCell>
                  <TableCell sx={{ color: '#fff', fontWeight: 700 }}>Date Generated</TableCell>
                  <TableCell sx={{ color: '#fff', fontWeight: 700 }}>Action</TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                {history.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} sx={{ textAlign: 'center', py: 6 }}>
                      No quizzes generated yet. Start by generating your first quiz!
                    </TableCell>
                  </TableRow>
                ) : (
                  history.map((item) => (
                    <TableRow key={item.id} hover>
                      <TableCell>{item.id}</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>{item.title}</TableCell>
                      <TableCell>
                        <a href={item.url} target="_blank" rel="noopener noreferrer" style={{ color: '#6b21a8', textDecoration: 'none' }}>
                          {item.url.length > 60 ? `${item.url.substring(0, 60)}...` : item.url}
                        </a>
                      </TableCell>
                      <TableCell>{new Date(item.date_generated).toLocaleString()}</TableCell>
                      <TableCell>
                        <Button variant="contained" size="small" onClick={() => handleViewQuiz(item.id)}>
                          View Details
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Paper>

      <Dialog fullWidth maxWidth="lg" open={dialogOpen} onClose={() => setDialogOpen(false)}>
        <DialogTitle>
          Quiz Details
          <IconButton
            aria-label="close"
            onClick={() => setDialogOpen(false)}
            sx={{ position: 'absolute', right: 8, top: 8, color: (theme) => theme.palette.grey[500] }}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers sx={{ minHeight: 300 }}>
          {dialogLoading ? (
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', p: 6 }}>
              <CircularProgress />
            </Box>
          ) : (
            selectedQuiz && <QuizDisplay quizData={selectedQuiz} showAnswers={true} />
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)} color="primary">
            Close
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar open={snackbar.open} autoHideDuration={4000} onClose={closeSnackbar}>
        <Alert onClose={closeSnackbar} severity={snackbar.severity}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

// Main App Component
export default function App() {
  const [activeTab, setActiveTab] = useState(0);
  const [refreshHistoryTrigger, setRefreshHistoryTrigger] = useState(0);

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  // trigger to refresh history after generating a quiz
  const onGenerated = () => {
    setRefreshHistoryTrigger((s) => s + 1);
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AppBar position="static" elevation={6} color="primary">
        <Toolbar>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Paper elevation={3} sx={{ display: 'flex', alignItems: 'center', p: 1, borderRadius: 2 }}>
              <EmojiEventsIcon color="secondary" sx={{ fontSize: 36 }} />
            </Paper>

            <Typography variant="h5" fontWeight={700}>
              AI Wiki Quiz Generator
            </Typography>
          </Box>
        </Toolbar>
      </AppBar>

      <Container sx={{ py: 4, maxWidth: '1200px !important' }}>
        <Paper sx={{ mb: 3 }} elevation={1}>
          <Tabs value={activeTab} onChange={handleTabChange} indicatorColor="primary" textColor="primary" variant="fullWidth">
            <Tab
              icon={<SendIcon />}
              iconPosition="start"
              label="Generate Quiz"
              aria-controls="generate-tab"
              id="generate-tab-btn"
            />
            <Tab
              icon={<HistoryIcon />}
              iconPosition="start"
              label="Quiz History"
              aria-controls="history-tab"
              id="history-tab-btn"
            />
          </Tabs>
        </Paper>

        <Box>
          {activeTab === 0 && <GenerateQuizTab onGenerated={onGenerated} />}
          {activeTab === 1 && <HistoryTab key={refreshHistoryTrigger} />}
        </Box>
      </Container>
    </ThemeProvider>
  );
}
