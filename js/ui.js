/**
 * UIManager — DOM 조작 및 렌더링 담당
 */
class UIManager {
    constructor() {
        // DOM references
        this.grid = document.getElementById('number-grid');
        this.excludedCountEl = document.getElementById('excluded-count');
        this.remainingCountEl = document.getElementById('remaining-count');
        this.gameCountInput = document.getElementById('game-count');
        this.resultsSection = document.getElementById('results-section');
        this.resultsContainer = document.getElementById('results-container');
        this.toastEl = document.getElementById('toast');
        this.toastTimer = null;
    }

    /**
     * 45개 번호 그리드 렌더링
     */
    renderGrid() {
        this.grid.innerHTML = '';
        for (let i = 1; i <= LottoGenerator.TOTAL_NUMBERS; i++) {
            const cell = document.createElement('button');
            cell.className = 'num-cell';
            cell.textContent = i;
            cell.dataset.num = i;
            cell.setAttribute('role', 'gridcell');
            cell.setAttribute('aria-label', `번호 ${i}`);
            this.grid.appendChild(cell);
        }
    }

    /**
     * 셀 제외 상태 업데이트
     * @param {number} num
     * @param {boolean} excluded
     */
    setCellExcluded(num, excluded) {
        const cell = this.grid.querySelector(`[data-num="${num}"]`);
        if (!cell) return;

        if (excluded) {
            cell.classList.add('excluded');
            cell.setAttribute('aria-label', `번호 ${num}, 제외됨`);
        } else {
            cell.classList.remove('excluded');
            cell.setAttribute('aria-label', `번호 ${num}`);
        }
    }

    /**
     * 비활성 셀 업데이트 (최대 제외 도달 시)
     * @param {LottoGenerator} generator
     */
    updateDisabledCells(generator) {
        const cells = this.grid.querySelectorAll('.num-cell');
        cells.forEach(cell => {
            const num = parseInt(cell.dataset.num);
            if (generator.isMaxExcluded && !generator.isExcluded(num)) {
                cell.classList.add('disabled');
            } else {
                cell.classList.remove('disabled');
            }
        });
    }

    /**
     * 상태 바 업데이트
     * @param {number} excluded
     * @param {number} remaining
     */
    updateStatus(excluded, remaining) {
        this.excludedCountEl.textContent = excluded;
        this.remainingCountEl.textContent = remaining;
    }

    /**
     * 게임 수 값 가져오기
     * @returns {number}
     */
    getGameCount() {
        return parseInt(this.gameCountInput.value) || 5;
    }

    /**
     * 게임 수 설정
     * @param {number} count
     */
    setGameCount(count) {
        this.gameCountInput.value = Math.max(1, Math.min(10, count));
    }

    /**
     * 결과 렌더링
     * @param {number[][]} results
     */
    renderResults(results) {
        const labels = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'];
        this.resultsContainer.innerHTML = '';

        results.forEach((game, gi) => {
            const row = document.createElement('div');
            row.className = 'result-game';

            const label = document.createElement('span');
            label.className = 'game-label';
            label.textContent = labels[gi];
            row.appendChild(label);

            const ballsContainer = document.createElement('div');
            ballsContainer.className = 'game-balls';

            game.forEach((num, bi) => {
                const ball = document.createElement('span');
                ball.className = `ball ${LottoGenerator.getBallColorClass(num)}`;
                ball.textContent = num;
                ball.style.setProperty('--ball-i', bi);
                ballsContainer.appendChild(ball);
            });

            row.appendChild(ballsContainer);
            this.resultsContainer.appendChild(row);
        });

        this.resultsSection.classList.remove('hidden');

        // Scroll to results
        setTimeout(() => {
            this.resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 200);
    }

    /**
     * 결과 숨기기
     */
    hideResults() {
        this.resultsSection.classList.add('hidden');
        this.resultsContainer.innerHTML = '';
    }

    /**
     * 그리드 전체 초기화 (시각적)
     */
    resetGrid() {
        const cells = this.grid.querySelectorAll('.num-cell');
        cells.forEach(cell => {
            cell.classList.remove('excluded', 'disabled');
            const num = cell.dataset.num;
            cell.setAttribute('aria-label', `번호 ${num}`);
        });
    }

    /**
     * 토스트 메시지 표시
     * @param {string} message
     * @param {'info'|'error'|'success'} type
     * @param {number} duration
     */
    showToast(message, type = 'info', duration = 2500) {
        if (this.toastTimer) {
            clearTimeout(this.toastTimer);
        }

        this.toastEl.textContent = message;
        this.toastEl.className = 'toast';

        if (type === 'error') this.toastEl.classList.add('toast-error');
        if (type === 'success') this.toastEl.classList.add('toast-success');

        // Force reflow for re-animation
        void this.toastEl.offsetWidth;
        this.toastEl.classList.add('visible');

        this.toastTimer = setTimeout(() => {
            this.toastEl.classList.remove('visible');
        }, duration);
    }

    /**
     * 결과를 텍스트로 포맷
     * @param {number[][]} results
     * @returns {string}
     */
    formatResultsText(results) {
        const labels = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'];
        return results.map((game, i) =>
            `${labels[i]}: ${game.map(n => String(n).padStart(2, ' ')).join(', ')}`
        ).join('\n');
    }

    /**
     * 결과 클립보드 복사
     * @param {number[][]} results
     */
    async copyResults(results) {
        const text = '🎰 네거티브 로또 생성 결과\n' +
            '━━━━━━━━━━━━━━━━━━\n' +
            this.formatResultsText(results) +
            '\n━━━━━━━━━━━━━━━━━━';

        try {
            await navigator.clipboard.writeText(text);
            this.showToast('✅ 결과가 복사되었습니다!', 'success');
        } catch (e) {
            // Fallback
            const ta = document.createElement('textarea');
            ta.value = text;
            ta.style.position = 'fixed';
            ta.style.opacity = '0';
            document.body.appendChild(ta);
            ta.select();
            document.execCommand('copy');
            document.body.removeChild(ta);
            this.showToast('✅ 결과가 복사되었습니다!', 'success');
        }
    }
}
