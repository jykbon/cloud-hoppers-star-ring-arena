'use strict';

// The bell waits for both local seats. It never advances the match clock.
class PairStart {
    constructor() {
        this.clear();
    }

    clear() {
        this.joined = [false, false];
        this.expires = null;
        this.go = null;
    }

    update(now, jumps) {
        if (this.go !== null) return now >= this.go;
        if (this.expires !== null && now >= this.expires) this.clear();
        for (let i = 0; i < 2; i++) {
            if (jumps[i] && !this.joined[i]) {
                this.joined[i] = true;
                this.expires = now + 15000;
            }
        }
        if (this.joined.every(Boolean)) this.go = now + 750;
        return false;
    }
}

if (typeof module !== 'undefined') module.exports = PairStart;
