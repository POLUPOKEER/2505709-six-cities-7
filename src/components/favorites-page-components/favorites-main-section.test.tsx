import {
  cleanup,
  render,
  screen,
  within,
} from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useAppSelector } from '../../store/store-hooks';
import { getMockOffers } from '../../utils/mocks';
import FavoritesMainSection from './favorites-main-section';

vi.mock('../../store/store-hooks', () => ({
  useAppSelector: vi.fn(),
}));

vi.mock('../offer-card', () => ({
  default: ({
    offerData,
    variant,
  }: {
    offerData: { id: string };
    variant: string;
  }) => (
    <div data-testid="offer-card" data-variant={variant}>
      {offerData.id}
    </div>
  ),
}));

describe('Component: FavoritesMainSection', () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it('should group favorite offers by city without duplicate cities', () => {

    const favoriteOffers = getMockOffers(2);

    vi.mocked(useAppSelector).mockReturnValue(favoriteOffers);

    render(
      <MemoryRouter>
        <FavoritesMainSection />
      </MemoryRouter>
    );

    expect(
      screen.getByRole('heading', { name: 'Saved listing' })
    ).toBeInTheDocument();

    const groups = screen.getAllByRole('listitem');

    expect(groups).toHaveLength(2);

    const amsterdamGroup = within(groups[0]);
    const parisGroup = within(groups[1]);

    expect(
      amsterdamGroup.getByRole('link', { name: favoriteOffers[0].city.name })
    ).toBeInTheDocument();
    expect(amsterdamGroup.getAllByTestId('offer-card')).toHaveLength(1);

    expect(
      parisGroup.getByRole('link', { name: favoriteOffers[1].city.name })
    ).toBeInTheDocument();

    screen.getAllByTestId('offer-card').forEach((card) => {
      expect(card).toHaveAttribute('data-variant', 'favorites');
    });
  });
});
