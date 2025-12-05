git checkout --orphan temp_clean_v2
git add .
git commit -m "Initial commit"
git branch -D main
git branch -m main
git push -f origin main
