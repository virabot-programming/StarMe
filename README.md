# ⭐ StarMe

## 🚀 How to Run

### Step 1: Open GitHub
Go to https://github.com and sign in to your account.

### Step 2: Open Developer Tools
Press `F12` or `Ctrl + Shift + I`.

### Step 3: Open Console
Click the **Console** tab.

### Step 4: Run StarMe
Review the [StarMe.js source code](https://github.com/virabot-programming/StarMe/blob/main/StarMe.js), then paste this command into the Console:

```javascript
fetch("https://raw.githubusercontent.com/virabot-programming/StarMe/main/StarMe.js")
  .then(response => {
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return response.text();
  })
  .then(code => {
    (0, eval)(code);
  })
  .catch(error => console.error("StarMe error:", error));
```

### Step 5: Done! ⭐
StarMe will attempt to star the public repositories owned by `virabot-programming`.

Check the Console for results.

> ⚠️ Only run the command if you trust the source code.
> Browser security settings may prevent execution.
