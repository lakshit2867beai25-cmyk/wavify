import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import { ThemeProvider } from '../context/ThemeContext';
import { MusicLibraryProvider } from '../context/MusicLibraryContext';
import { PlayerProvider } from '../context/PlayerContext';
import PlansPage from '../pages/PlansPage';
import BrowsePage from '../pages/BrowsePage';

function AllProviders({ children }) {
  return (
    <MemoryRouter>
      <ThemeProvider>
        <AuthProvider>
          <MusicLibraryProvider>
            <PlayerProvider>{children}</PlayerProvider>
          </MusicLibraryProvider>
        </AuthProvider>
      </ThemeProvider>
    </MemoryRouter>
  );
}

describe('Subscription Model (PlansPage)', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  test('toggles between Monthly and Annual billing prices', () => {
    render(
      <AllProviders>
        <PlansPage />
      </AllProviders>
    );

    expect(screen.getByText('119')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /annual billing/i }));
    expect(screen.getByText('95')).toBeInTheDocument();
  });

  test('opens checkout modal when selecting Pro plan and validates UPI input', () => {
    render(
      <AllProviders>
        <PlansPage />
      </AllProviders>
    );

    fireEvent.click(screen.getByRole('button', { name: /subscribe to pro/i }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /pay ₹119 & activate pro/i }));
    expect(screen.getByText(/account holder name is required/i)).toBeInTheDocument();
  });
});

describe('BrowsePage filtering', () => {
  test('filters curated songs by genre chip', () => {
    render(
      <AllProviders>
        <BrowsePage searchQuery="" onSearchChange={jest.fn()} />
      </AllProviders>
    );

    fireEvent.click(screen.getByRole('button', { name: 'English' }));
    expect(screen.getByText(/showing/i)).toHaveTextContent('4 tracks in English');
    expect(screen.getByText('Blank Space')).toBeInTheDocument();
  });
});
