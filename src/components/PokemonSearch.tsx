'use client';

import * as React from 'react';
import { Combobox } from '@base-ui/react/combobox';
import { Pokemon, pokemonData } from '@/data/pokemon';
import styles from './PokemonSearch.module.css';

interface PokemonSearchProps {
  onSelect: (pokemon: Pokemon) => void;
  excludeIds: string[];
  pool?: Pokemon[];
}

export function PokemonSearch({ onSelect, excludeIds, pool = pokemonData }: PokemonSearchProps) {
  const [value, setValue] = React.useState<string | null>(null);
  const [inputValue, setInputValue] = React.useState('');
  const [open, setOpen] = React.useState(false);

  // Filter the list based on the user's text input
  const suggestions = React.useMemo(() => {
    const query = inputValue.trim().toLowerCase();
    
    // Filter out already guessed Pokemon from the active pool
    const availablePokemon = pool.filter(
      (p) => !excludeIds.includes(p.id)
    );

    if (!query) {
      // Return top 8 default popular pokemon when input is empty
      return availablePokemon.slice(0, 8);
    }

    // Match query against name, id, or types
    return availablePokemon
      .filter(
        (p) =>
          p.name.toLowerCase().includes(query) ||
          p.id.includes(query) ||
          p.type1.toLowerCase().includes(query) ||
          p.type2.toLowerCase().includes(query)
      )
      .slice(0, 10); // Limit to top 10 for performance and UI
  }, [inputValue, excludeIds, pool]);

  const handleValueChange = (newValue: string | null) => {
    setValue(newValue);
    if (newValue) {
      const selectedPokemon = pool.find((p) => p.id === newValue) || pokemonData.find((p) => p.id === newValue);
      if (selectedPokemon) {
        onSelect(selectedPokemon);
      }
      // Reset search text and value selection to clear the input
      setInputValue('');
      setValue(null);
      setOpen(false);
    }
  };

  return (
    <div className={styles.wrapper}>
      <Combobox.Root
        value={value}
        onValueChange={handleValueChange}
        inputValue={inputValue}
        onInputValueChange={setInputValue}
        open={open}
        onOpenChange={setOpen}
        autoHighlight={true}
      >
        <div className={styles.inputContainer}>
          <Combobox.Input
            className={styles.input}
            placeholder="Type Pokémon name to guess..."
            aria-label="Guess a Pokémon"
            autoFocus
          />
          <Combobox.Trigger className={styles.trigger}>
            <span className={styles.triggerIcon}>▼</span>
          </Combobox.Trigger>
        </div>

        <Combobox.Portal>
          <Combobox.Positioner side="bottom" align="start" sideOffset={6} className={styles.positioner}>
            <Combobox.Popup className={styles.popup}>
              <Combobox.List className={styles.list}>
                {suggestions.length > 0 ? (
                  suggestions.map((pokemon) => (
                    <Combobox.Item
                      key={pokemon.id}
                      value={pokemon.id}
                      className={styles.item}
                    >
                      <span className={styles.itemIndex}>#{pokemon.id.padStart(3, '0')}</span>
                      <span className={styles.itemName}>{pokemon.name}</span>
                      <div className={styles.itemTypes}>
                        <span className={`${styles.typeBadge} ${styles[pokemon.type1]}`}>
                          {pokemon.type1}
                        </span>
                        {pokemon.type2 && (
                          <span className={`${styles.typeBadge} ${styles[pokemon.type2]}`}>
                            {pokemon.type2}
                          </span>
                        )}
                      </div>
                    </Combobox.Item>
                  ))
                ) : (
                  <Combobox.Empty className={styles.empty}>
                    No Pokémon found matching &ldquo;{inputValue}&rdquo;
                  </Combobox.Empty>
                )}
              </Combobox.List>
            </Combobox.Popup>
          </Combobox.Positioner>
        </Combobox.Portal>
      </Combobox.Root>
    </div>
  );
}
