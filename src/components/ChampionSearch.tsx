'use client';

import * as React from 'react';
import { Combobox } from '@base-ui/react/combobox';
import { Champion, championData } from '@/data/champions';
import styles from './ChampionSearch.module.css';

interface ChampionSearchProps {
  onSelect: (champion: Champion) => void;
  excludeIds: string[];
}

export function ChampionSearch({ onSelect, excludeIds }: ChampionSearchProps) {
  const [value, setValue] = React.useState<string | null>(null);
  const [inputValue, setInputValue] = React.useState('');
  const [open, setOpen] = React.useState(false);

  // Filter champions based on input text
  const suggestions = React.useMemo(() => {
    const query = inputValue.trim().toLowerCase();
    
    // Filter out already guessed champions
    const availableChampions = championData.filter(
      (c) => !excludeIds.includes(c.id)
    );

    if (!query) {
      // Show top 8 champions by default when input is empty
      return availableChampions.slice(0, 8);
    }

    return availableChampions
      .filter(
        (c) =>
          c.name.toLowerCase().includes(query) ||
          c.title.toLowerCase().includes(query) ||
          c.role1.toLowerCase().includes(query) ||
          c.role2.toLowerCase().includes(query) ||
          c.resource.toLowerCase().includes(query) ||
          c.region.toLowerCase().includes(query) ||
          c.year.toString().includes(query) ||
          c.releaseDate.includes(query) ||
          c.releasePatch.toLowerCase().includes(query) ||
          c.voiceActor.toLowerCase().includes(query) ||
          c.designer.some((d) => d.toLowerCase().includes(query))
      )
      .slice(0, 10); // Limit to top 10 suggestions
  }, [inputValue, excludeIds]);

  const handleValueChange = (newValue: string | null) => {
    setValue(newValue);
    if (newValue) {
      const selectedChampion = championData.find((c) => c.id === newValue);
      if (selectedChampion) {
        onSelect(selectedChampion);
      }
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
            placeholder="Type LoL Champion name to guess..."
            aria-label="Guess a Champion"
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
                  suggestions.map((champ) => (
                    <Combobox.Item
                      key={champ.id}
                      value={champ.id}
                      className={styles.item}
                    >
                      <div className={styles.itemMain}>
                        <span className={styles.itemName}>{champ.name}</span>
                        <span className={styles.itemTitle}>{champ.title}</span>
                      </div>
                      <div className={styles.itemRoles}>
                        <span className={`${styles.roleBadge} ${styles[champ.role1.toLowerCase()]}`}>
                          {champ.role1}
                        </span>
                        {champ.role2 !== 'None' && (
                          <span className={`${styles.roleBadge} ${styles[champ.role2.toLowerCase()]}`}>
                            {champ.role2}
                          </span>
                        )}
                      </div>
                    </Combobox.Item>
                  ))
                ) : (
                  <Combobox.Empty className={styles.empty}>
                    No Champions found matching &ldquo;{inputValue}&rdquo;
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
