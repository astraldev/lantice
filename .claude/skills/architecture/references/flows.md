# Screens and flows

| Kind        | Examples                                          | Where it leads                                           |
| ----------- | ------------------------------------------------- | -------------------------------------------------------- |
| **Place**   | Stories, Dictionary, Profile, Settings, Languages | Anywhere. The header and sidebar link to it.             |
| **Task**    | `/practice/level`, `/practice/setup`              | Level: Stories. Setup: the session.                      |
| **Session** | A story, custom practice, missed words            | A summary. Its header has no site controls while typing. |

## Tasks and onboarding

- Onboarding is a row of tasks for the first visit. Every other link opens the task itself.
- Both put the same step in `CourseSetupForm`. The step reports the pick, and the
  page decides what comes next. Only onboarding adds the progress bar.
- Back returns to the page that opened the task.
- A finished level task goes back to Stories, or takes its own place in the history when another page led
  there. Stories then opens the story picked before, if the level has it.

## Addresses

`app/practice/routes` writes the address of a story, and reads it on the pages that open one.

- `storyPaths` writes every address that names a story, and `useStoryAddress` reads it on the typing, reading
  and setup pages. Both use the type `StoryAddress`.
- An address without data, such as `/profile`, is plain text where it is used.
- `useStoriesPage` leads back to the Stories page.

## Settings

- Changing a setting never takes a person away from what they are doing. If it does not fit the open
  screen, offer first what the person most likely wants next, and offer to undo.
- A button names where it leads when that is not what the person expects: "Spanish stories" in place of
  "Next story".
- A setting that many screens need has a control in the header, and in the sidebar below 1024px. A page
  with a language control of its own sets `hasLanguageControl`, and the header and sidebar leave theirs out.
  The profile keeps both, because its own control lists only the chosen language and the ones with
  words to practice.

## Two languages

The **course** is what the person practices, and only the person changes it. The **open story** has a
language of its own, named in its address. Typing, reading, setup and the summary use that one, and
progress is saved under it.

| When                                     | What the person sees                 | Choices                                                   |
| ---------------------------------------- | ------------------------------------ | --------------------------------------------------------- |
| A link opens a story in another language | A page: "This story is in Russian"   | Open this story, or switch to Russian                     |
| They change the language while reading   | A dialog: "You now practice Spanish" | Keep reading, or undo                                     |
| They change it while setting up a story  | The same dialog                      | Pick a story, or undo. Closing it keeps the French story. |
| They finish a story in another language  | The summary, without "Next story"    | Go to the stories of the course                           |

- The page asks once for each language until the tab is closed. It does not ask about a story opened from
  inside the app.
- The dialog does not show when the person picks the language of the story or goes back to the previous one.
- A default is not a choice. A new person sees French, but a course is saved only when they pick one or
  open a first story, which then decides it. A saved language that the app does not have counts as none.
