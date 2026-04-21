/**
 * App — 메인 애플리케이션 초기화 및 이벤트 바인딩
 */
(function () {
    'use strict';

    const generator = new LottoGenerator();
    const ui = new UIManager();
    let lastResults = null;

    /**
     * 초기화
     */
    function init() {
        ui.renderGrid();
        bindEvents();
    }

    /**
     * 이벤트 바인딩
     */
    function bindEvents() {
        // Grid click (이벤트 위임)
        ui.grid.addEventListener('click', handleGridClick);

        // Game count +/-
        document.getElementById('btn-decrease').addEventListener('click', () => {
            ui.setGameCount(ui.getGameCount() - 1);
        });
        document.getElementById('btn-increase').addEventListener('click', () => {
            ui.setGameCount(ui.getGameCount() + 1);
        });

        // Generate
        document.getElementById('btn-generate').addEventListener('click', handleGenerate);

        // Reset all
        document.getElementById('btn-reset').addEventListener('click', handleResetAll);

        // Clear excluded only
        document.getElementById('btn-clear-exclude').addEventListener('click', handleClearExclude);

        // Copy results
        document.getElementById('btn-copy').addEventListener('click', handleCopy);
    }

    /**
     * 그리드 셀 클릭 핸들러
     */
    function handleGridClick(e) {
        const cell = e.target.closest('.num-cell');
        if (!cell || cell.classList.contains('disabled')) return;

        const num = parseInt(cell.dataset.num);
        const wasExcluded = generator.isExcluded(num);

        if (wasExcluded) {
            // 제외 해제
            generator.toggleExclude(num);
            ui.setCellExcluded(num, false);
        } else {
            // 제외 추가 시도
            if (generator.isMaxExcluded) {
                ui.showToast(`⚠️ 최대 ${LottoGenerator.MAX_EXCLUDE}개까지만 제외할 수 있습니다.`, 'error');
                return;
            }
            generator.toggleExclude(num);
            ui.setCellExcluded(num, true);
        }

        ui.updateStatus(generator.excludedCount, generator.remainingCount);
        ui.updateDisabledCells(generator);
    }

    /**
     * 번호 생성
     */
    function handleGenerate() {
        try {
            const count = ui.getGameCount();
            lastResults = generator.generate(count);
            ui.renderResults(lastResults);
        } catch (err) {
            ui.showToast(`⚠️ ${err.message}`, 'error', 3000);
        }
    }

    /**
     * 전체 초기화
     */
    function handleResetAll() {
        generator.clearExcluded();
        ui.resetGrid();
        ui.updateStatus(0, LottoGenerator.TOTAL_NUMBERS);
        ui.hideResults();
        ui.setGameCount(5);
        lastResults = null;
        ui.showToast('🔄 전체 초기화되었습니다.', 'info');
    }

    /**
     * 제외 번호만 초기화
     */
    function handleClearExclude() {
        generator.clearExcluded();
        ui.resetGrid();
        ui.updateStatus(0, LottoGenerator.TOTAL_NUMBERS);
        ui.showToast('🔄 제외 번호가 초기화되었습니다.', 'info');
    }

    /**
     * 결과 복사
     */
    function handleCopy() {
        if (!lastResults) {
            ui.showToast('⚠️ 먼저 번호를 생성해주세요.', 'error');
            return;
        }
        ui.copyResults(lastResults);
    }

    // DOM 준비 후 초기화
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
