/**
 * The game shell — one level of a game, from its intro to its win screen.
 * `GameScreen.tsx` puts it together; each of its parts keeps one concern:
 *
 *   GameHeader      home, name, purse, the race track and its task segments
 *   IntroCard       what the game shows before play
 *   HeldBoard       the board held still while the task or a help is read (a tap is caught)
 *   BoardDock       the fact and the help, a toast pinned to the bottom of the screen
 *     OutroLine       the fact after a right answer, read part by part
 *     HelpArea        the help: say again, fold to a bar, close
 *   WinSummary      the win screen
 *
 *   useTaskIntro      the intro, as shown and as said
 *   useTaskVoice      the intro and each task read out
 *   useSaidAloud      a phrase the board waits for, and whether it is still being said
 *   useScreenRest     screen time, and the rest after it
 *   useCompanionPace  where the companion stands, and idle drift
 *   useIdleExplain    a task that explains itself after a long silence
 *   useHelpFlow       help when it is due: a script on the stage, or the module's how-to
 *   useHelpAttention  bringing the help into sight; the nudge after a held tap
 *   useOutro          the fact after a right answer, and the wait for it
 *   useLevelEnd       the end of a level: crunch, chest, jingle, the win read out
 *   useTaskCallbacks  what a board reports back
 */
export { GameScreen } from './GameScreen';
