with open("src/design/tokens.css", "r") as f:
    content = f.read()

new_classes = """
.btn-3d-danger {
  background: linear-gradient(180deg, #F43F5E 0%, #E11D48 100%);
  color: #FFF;
  border: 1px solid #BE123C;
  transform: translateY(0);
  box-shadow: 0 4px 0 0 #9F1239, 0 6px 10px rgba(225, 29, 72, 0.35);
  transition: all 0.12s cubic-bezier(0.4, 0, 0.2, 1);
}
.btn-3d-danger:active {
  transform: translateY(4px);
  box-shadow: 0 0px 0 0 #9F1239, 0 2px 5px rgba(225, 29, 72, 0.25);
}

.panel-tactile-notes {
  background: var(--glass-elevated);
  border: 1px solid var(--border-strong);
  transform: translateY(0);
  box-shadow: 0 4px 0 0 rgba(0, 0, 0, 0.4), 0 6px 10px rgba(0,0,0,0.25);
  transition: all 0.12s cubic-bezier(0.4, 0, 0.2, 1);
}
.panel-tactile-notes:active {
  transform: translateY(4px);
  box-shadow: 0 0px 0 0 rgba(0, 0, 0, 0.4), 0 2px 5px rgba(0,0,0,0.2);
}
.panel-tactile-notes.active-mode {
  background: rgba(200, 155, 60, 0.15);
  border-color: var(--accent-gold);
  color: var(--accent-gold-bright);
}
"""

if "btn-3d-danger" not in content:
    content = content.replace(".noise-overlay {", new_classes + "\n.noise-overlay {")
    with open("src/design/tokens.css", "w") as f:
        f.write(content)
