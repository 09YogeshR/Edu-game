class NQueensGame {
    constructor(boardSize = 8) {
        this.boardSize = boardSize;
        this.board = Array(boardSize).fill().map(() => Array(boardSize).fill(0));
        this.queens = [];
        this.isSolving = false;
    }

    initBoard(containerId) {
        const container = document.getElementById(containerId);
        container.innerHTML = '';

        // Create board
        const board = document.createElement('div');
        board.className = 'nqueen-board';
        board.style.display = 'grid';
        board.style.gridTemplateColumns = `repeat(${this.boardSize}, 1fr)`;
        board.style.gap = '2px';
        board.style.margin = '20px auto';
        board.style.width = '400px';
        board.style.height = '400px';

        for (let row = 0; row < this.boardSize; row++) {
            for (let col = 0; col < this.boardSize; col++) {
                const cell = document.createElement('div');
                cell.className = 'nqueen-cell';
                cell.dataset.row = row;
                cell.dataset.col = col;
                cell.style.width = '100%';
                cell.style.height = '100%';
                cell.style.backgroundColor = (row + col) % 2 === 0 ? '#f0d9b5' : '#b58863';
                cell.style.display = 'flex';
                cell.style.alignItems = 'center';
                cell.style.justifyContent = 'center';
                cell.style.cursor = 'pointer';
                cell.style.fontSize = '2rem';

                cell.addEventListener('click', () => this.toggleQueen(row, col));

                board.appendChild(cell);
            }
        }

        container.appendChild(board);

        // Create controls
        const controls = document.createElement('div');
        controls.className = 'nqueen-controls';
        controls.style.textAlign = 'center';
        controls.style.marginTop = '20px';

        const solveBtn = document.createElement('button');
        solveBtn.textContent = 'Solve Automatically';
        solveBtn.className = 'btn btn-primary';
        solveBtn.style.marginRight = '10px';
        solveBtn.addEventListener('click', () => this.solve());

        const resetBtn = document.createElement('button');
        resetBtn.textContent = 'Reset Board';
        resetBtn.className = 'btn btn-ghost';
        resetBtn.addEventListener('click', () => this.reset());

        const sizeSelect = document.createElement('select');
        sizeSelect.className = 'btn btn-ghost';
        sizeSelect.style.marginLeft = '10px';
        for (let i = 4; i <= 12; i++) {
            const option = document.createElement('option');
            option.value = i;
            option.textContent = `${i}x${i}`;
            if (i === this.boardSize) option.selected = true;
            sizeSelect.appendChild(option);
        }
        sizeSelect.addEventListener('change', (e) => {
            this.boardSize = parseInt(e.target.value);
            this.reset();
        });

        controls.appendChild(solveBtn);
        controls.appendChild(resetBtn);
        controls.appendChild(sizeSelect);

        container.appendChild(controls);

        // Create status
        const status = document.createElement('div');
        status.id = 'nqueen-status';
        status.style.textAlign = 'center';
        status.style.marginTop = '10px';
        status.style.fontSize = '1.1rem';
        status.textContent = 'Click cells to place queens. No two queens should attack each other.';
        container.appendChild(status);

        this.updateBoard();
    }

    toggleQueen(row, col) {
        if (this.isSolving) return;

        if (this.board[row][col] === 1) {
            this.board[row][col] = 0;
            this.queens = this.queens.filter(q => !(q.row === row && q.col === col));
        } else {
            // Check if placing here would create conflicts
            if (this.isSafe(row, col)) {
                this.board[row][col] = 1;
                this.queens.push({row, col});
            }
        }
        this.updateBoard();
        this.checkSolution();
    }

    isSafe(row, col) {
        // Check row and column
        for (let i = 0; i < this.boardSize; i++) {
            if (this.board[row][i] === 1 || this.board[i][col] === 1) return false;
        }

        // Check diagonals
        for (let i = 0; i < this.boardSize; i++) {
            for (let j = 0; j < this.boardSize; j++) {
                if (this.board[i][j] === 1) {
                    if (Math.abs(i - row) === Math.abs(j - col)) return false;
                }
            }
        }

        return true;
    }

    updateBoard() {
        const cells = document.querySelectorAll('.nqueen-cell');
        cells.forEach(cell => {
            const row = parseInt(cell.dataset.row);
            const col = parseInt(cell.dataset.col);
            cell.textContent = this.board[row][col] === 1 ? '♛' : '';
            cell.style.backgroundColor = (row + col) % 2 === 0 ? '#f0d9b5' : '#b58863';
        });
    }

    checkSolution() {
        const status = document.getElementById('nqueen-status');
        if (this.queens.length === this.boardSize) {
            if (this.isValidSolution()) {
                status.textContent = '🎉 Congratulations! You solved the N-Queens problem!';
                status.style.color = '#00f2ff';
            } else {
                status.textContent = 'Queens are placed but there are conflicts. Try again!';
                status.style.color = '#ff6b6b';
            }
        } else {
            status.textContent = `Placed ${this.queens.length} out of ${this.boardSize} queens.`;
            status.style.color = '#94a3b8';
        }
    }

    isValidSolution() {
        // Check all queens don't attack each other
        for (let i = 0; i < this.queens.length; i++) {
            for (let j = i + 1; j < this.queens.length; j++) {
                const q1 = this.queens[i];
                const q2 = this.queens[j];
                if (q1.row === q2.row || q1.col === q2.col ||
                    Math.abs(q1.row - q2.row) === Math.abs(q1.col - q2.col)) {
                    return false;
                }
            }
        }
        return true;
    }

    async solve() {
        this.isSolving = true;
        this.reset();
        const status = document.getElementById('nqueen-status');
        status.textContent = 'Solving...';

        if (this.solveNQueens(0)) {
            status.textContent = 'Solution found! This is one possible arrangement.';
            status.style.color = '#00f2ff';
        } else {
            status.textContent = 'No solution exists for this board size.';
            status.style.color = '#ff6b6b';
        }

        this.isSolving = false;
    }

    solveNQueens(col) {
        if (col >= this.boardSize) return true;

        for (let row = 0; row < this.boardSize; row++) {
            if (this.isSafe(row, col)) {
                this.board[row][col] = 1;
                this.queens.push({row, col});
                this.updateBoard();

                // Add delay for visualization
                setTimeout(() => {}, 100);

                if (this.solveNQueens(col + 1)) return true;

                this.board[row][col] = 0;
                this.queens.pop();
                this.updateBoard();
            }
        }
        return false;
    }

    reset() {
        this.board = Array(this.boardSize).fill().map(() => Array(this.boardSize).fill(0));
        this.queens = [];
        this.isSolving = false;
        this.initBoard('game-nqueen');
    }
}

// Global instance
let nQueensGame;

function initNQueens() {
    nQueensGame = new NQueensGame();
    nQueensGame.initBoard('game-nqueen');
}
