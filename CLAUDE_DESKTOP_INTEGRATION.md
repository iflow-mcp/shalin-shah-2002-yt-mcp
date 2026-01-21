# Integrating YouTube Learning Path MCP Server with Claude Desktop

## 📍 Step 1: Locate Claude Desktop Config File

The configuration file is located at:
```
%APPDATA%\Claude\claude_desktop_config.json
```

**Full path example:**
```
C:\Users\YourUsername\AppData\Roaming\Claude\claude_desktop_config.json
```

## 🔧 Step 2: Edit the Configuration File

### Option A: Using File Explorer

1. Press `Win + R` to open Run dialog
2. Type: `%APPDATA%\Claude`
3. Press Enter
4. Open `claude_desktop_config.json` in a text editor (Notepad, VS Code, etc.)

### Option B: Using PowerShell

```powershell
# Open the file in notepad
notepad "$env:APPDATA\Claude\claude_desktop_config.json"
```

## ⚙️ Step 3: Add MCP Server Configuration

Add the following configuration to the file:

### If the file is empty or new:
```json
{
  "mcpServers": {
    "youtube-learning": {
      "command": "node",
      "args": ["d:\\S_Projects\\Yt-MCP\\index.js"]
    }
  }
}
```

### If you already have other MCP servers configured:
```json
{
  "mcpServers": {
    "existing-server": {
      "command": "...",
      "args": ["..."]
    },
    "youtube-learning": {
      "command": "node",
      "args": ["d:\\S_Projects\\Yt-MCP\\index.js"]
    }
  }
}
```

## 🔍 Configuration Breakdown

```json
{
  "mcpServers": {                           // Root object for all MCP servers
    "youtube-learning": {                   // Server name (can be anything)
      "command": "node",                    // Command to run (Node.js)
      "args": [                             // Arguments passed to node
        "d:\\S_Projects\\Yt-MCP\\index.js"  // Path to your MCP server
      ]
    }
  }
}
```

**Important Notes:**
- ✅ Use double backslashes (`\\`) in Windows paths
- ✅ Use the absolute path to your `index.js` file
- ✅ Ensure the path matches your project location
- ✅ The server name (`youtube-learning`) can be customized

## 🔄 Step 4: Restart Claude Desktop

1. **Completely close** Claude Desktop
2. **Reopen** Claude Desktop
3. The MCP server will now be loaded automatically

## ✅ Step 5: Verify Integration

After restarting Claude Desktop, you should see your MCP tools available. Test by asking Claude:

```
"What MCP tools are available?"
```

or

```
"Generate a learning path for Flutter Developer at beginner level"
```

## 🛠️ Available MCP Tools in Claude Desktop

Once integrated, you'll have access to these 5 tools:

### 1. **generate_learning_path**
Generate a structured learning curriculum from YouTube videos.

**Example usage in Claude:**
```
"Create a learning path for MERN Stack at beginner level"
```

### 2. **search_youtube**
Search YouTube for videos on any topic.

**Example usage in Claude:**
```
"Search YouTube for React hooks tutorials"
```

### 3. **get_video_details**
Get detailed information about a specific YouTube video.

**Example usage in Claude:**
```
"Get details for YouTube video dQw4w9WgXcQ"
```

### 4. **get_available_paths**
List all available learning paths and levels.

**Example usage in Claude:**
```
"What learning paths are available?"
```

### 5. **get_channel_info**
Get statistics about a YouTube channel.

**Example usage in Claude:**
```
"Get info for YouTube channel UCwXdFgeE9KYzlDdR7TG9cMw"
```

## 🚨 Troubleshooting

### Issue 1: Tools Not Showing Up

**Solution:**
1. Verify the config file path is correct
2. Check JSON syntax is valid (no trailing commas, proper quotes)
3. Ensure Claude Desktop is completely closed before reopening
4. Check the path to `index.js` is correct with double backslashes

### Issue 2: "Command not found" Error

**Solution:**
- Verify Node.js is installed: Open PowerShell and run:
```powershell
node --version
```
- If Node.js is not found, install it from: https://nodejs.org/

### Issue 3: Server Fails to Start

**Solution:**
1. Test the server manually first:
```powershell
cd d:\S_Projects\Yt-MCP
npm start
```
2. Check for errors in the output
3. Ensure all dependencies are installed:
```powershell
npm install
```

### Issue 4: Wrong Path in Config

**Solution:**
Update the path in the config file to match your actual project location:
```json
"args": ["YOUR_ACTUAL_PATH\\Yt-MCP\\index.js"]
```

To find your current path, run in your project directory:
```powershell
cd d:\S_Projects\Yt-MCP
$PWD.Path
```

## 📝 Complete Configuration Example

Here's a complete working example:

```json
{
  "mcpServers": {
    "youtube-learning": {
      "command": "node",
      "args": ["d:\\S_Projects\\Yt-MCP\\index.js"],
      "env": {
        "YOUTUBE_API_KEY": "AIzaSyBA5WlBam5VRud8lvAdFnIjGsho9g-WW7w"
      }
    }
  }
}
```

**Note:** The `env` section is optional since your API key is already in the `.env` file and hardcoded in `config.js`.

## 🎯 Quick Test After Integration

Ask Claude these questions to test the integration:

1. **"What learning paths are available?"**
   - Should list: Flutter Developer, MERN Stack, Data Structures and Algorithms

2. **"Generate a beginner learning path for Flutter Developer"**
   - Should return a 6-week curriculum with YouTube videos

3. **"Search YouTube for Python tutorials with 5 results"**
   - Should return 5 YouTube videos about Python

## 💡 Usage Tips

1. **Be specific** with your requests:
   - ✅ "Generate a learning path for MERN Stack at intermediate level"
   - ❌ "Teach me MERN"

2. **Natural language works:**
   - "What are the best videos for learning React?"
   - "Show me a curriculum for Data Structures"
   - "Find tutorials about Flutter animations"

3. **The tools will be used automatically** by Claude when relevant to your request

## 🔐 Security Note

Your YouTube API key is stored in:
- `.env` file (gitignored)
- `src/config/config.js` (hardcoded fallback)

Keep your API key secure and don't share your config files publicly.

## 📞 Need Help?

If you encounter issues:
1. Check the MCP server logs in Claude Desktop
2. Test the server manually: `npm start`
3. Verify the Swagger UI works: `npm run api` then open http://localhost:3000/api-docs
4. Check Node.js version: `node --version` (should be 14.x or higher)

## ✨ What's Next?

After integration, you can:
- Ask Claude to generate learning paths for any supported skill
- Search YouTube through natural conversation
- Get video recommendations and statistics
- Build custom curricula for your learning goals

The MCP server runs in the background every time Claude Desktop starts!
