/**
 * LottoGenerator — 로또 번호 생성 엔진
 * 
 * 제외 번호를 관리하고 Fisher-Yates 셔플로 번호를 생성합니다.
 */
class LottoGenerator {
    static TOTAL_NUMBERS = 45;
    static PICK_COUNT = 6;
    static MAX_EXCLUDE = 39; // 45 - 6 = 39

    constructor() {
        this.excludedNumbers = new Set();
    }

    /**
     * 번호를 제외 목록에 토글
     * @param {number} num - 1~45
     * @returns {boolean} 토글 후 제외 상태
     */
    toggleExclude(num) {
        if (this.excludedNumbers.has(num)) {
            this.excludedNumbers.delete(num);
            return false;
        }

        if (this.excludedNumbers.size >= LottoGenerator.MAX_EXCLUDE) {
            return false; // 더 이상 제외 불가
        }

        this.excludedNumbers.add(num);
        return true;
    }

    /**
     * 특정 번호가 제외되었는지 확인
     * @param {number} num
     * @returns {boolean}
     */
    isExcluded(num) {
        return this.excludedNumbers.has(num);
    }

    /**
     * 제외 번호 전체 초기화
     */
    clearExcluded() {
        this.excludedNumbers.clear();
    }

    /**
     * 가용 번호 풀 반환
     * @returns {number[]}
     */
    getAvailablePool() {
        const pool = [];
        for (let i = 1; i <= LottoGenerator.TOTAL_NUMBERS; i++) {
            if (!this.excludedNumbers.has(i)) {
                pool.push(i);
            }
        }
        return pool;
    }

    /**
     * 유효성 검증
     * @returns {{ valid: boolean, message?: string }}
     */
    validate() {
        const pool = this.getAvailablePool();
        if (pool.length < LottoGenerator.PICK_COUNT) {
            return {
                valid: false,
                message: `번호가 부족합니다! 최소 ${LottoGenerator.PICK_COUNT}개의 번호가 필요합니다. (현재 ${pool.length}개)`
            };
        }
        return { valid: true };
    }

    /**
     * Fisher-Yates 셔플 기반 번호 생성
     * @param {number} gameCount - 생성할 게임 수 (1~10)
     * @returns {number[][]} 각 게임별 6개 번호 배열 (오름차순 정렬)
     */
    generate(gameCount) {
        const validation = this.validate();
        if (!validation.valid) {
            throw new Error(validation.message);
        }

        gameCount = Math.max(1, Math.min(10, gameCount));
        const results = [];

        for (let g = 0; g < gameCount; g++) {
            const pool = this.getAvailablePool();

            // Fisher-Yates shuffle
            for (let i = pool.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [pool[i], pool[j]] = [pool[j], pool[i]];
            }

            // Pick first 6, sort ascending
            const picked = pool.slice(0, LottoGenerator.PICK_COUNT).sort((a, b) => a - b);
            results.push(picked);
        }

        return results;
    }

    /**
     * 번호에 해당하는 공 색상 클래스 반환
     * @param {number} num
     * @returns {string} CSS class name
     */
    static getBallColorClass(num) {
        if (num <= 10) return 'ball-yellow';
        if (num <= 20) return 'ball-blue';
        if (num <= 30) return 'ball-red';
        if (num <= 40) return 'ball-gray';
        return 'ball-green';
    }

    /**
     * 제외된 번호 수
     * @returns {number}
     */
    get excludedCount() {
        return this.excludedNumbers.size;
    }

    /**
     * 남은 번호 수
     * @returns {number}
     */
    get remainingCount() {
        return LottoGenerator.TOTAL_NUMBERS - this.excludedNumbers.size;
    }

    /**
     * 최대 제외 가능 여부
     * @returns {boolean}
     */
    get isMaxExcluded() {
        return this.excludedNumbers.size >= LottoGenerator.MAX_EXCLUDE;
    }
}
