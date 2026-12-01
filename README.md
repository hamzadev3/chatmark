# ChatMark

Experimental extension with the goal of allowing users to easily navigate chats within ChatGPT. 

![ChatMark icon](extension/icons/128.png)

Long AI conversations are difficult to navigate. Browser bookmarks point to an entire URL, not a particular paragraph. 

ChatMark adds a floating control that lets you capture your reading position, save named sections, and jump back without losing your place.

## Features

- Quick save and restore a reading position for each conversation.
- Return to the position you were reading before a jump.
- Collapsible panel, vertically draggable handle, light/dark themes and reduced-motion support.
- Locally stored.

## Install locally

1. Download or clone this repository, then extract the ZIP if needed.
2. In desktop Chrome, visit `chrome://extensions`.
3. Enable **Developer mode**, choose **Load unpacked**, and select the `extension/` directory (the one containing `manifest.json`).

## Usage

-**Quick save** overwrites the temporary saved spot for this conversation
-**Go to saved** returns there
-**Bookmark this spot** opens an editor for a permanent bookmark. To target a specific paragraph, select text in the chat before opening the editor. Clicking a named bookmark or rail marker jumps to it
-**Back to previous spot** toggles between your current and previous reading locations.

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
