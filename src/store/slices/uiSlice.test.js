// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import Cookies from 'js-cookie';

const load = async () => {
    vi.resetModules();
    return import('./uiSlice');
};

describe('uiSlice appearance settings', () => {
    beforeEach(() => {
        document.cookie.split(';').forEach((cookie) => {
            const name = cookie.split('=')[0].trim();
            if (name) document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/`;
        });
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    it('starts with Nastaleeq by default', async () => {
        const { uiSlice } = await load();
        const state = uiSlice.reducer(undefined, { type: 'init' });
        expect(state.urduFont).toBe('nastaleeq');
    });

    it('restores saved choices from a cookie', async () => {
        Cookies.set('urduFont', 'naskh');
        const { uiSlice } = await load();
        const state = uiSlice.reducer(undefined, { type: 'init' });
        expect(state.urduFont).toBe('naskh');
    });

    it('ignores saved values that are not valid', async () => {
        Cookies.set('urduFont', 'comic-sans');
        const { uiSlice } = await load();
        const state = uiSlice.reducer(undefined, { type: 'init' });
        expect(state.urduFont).toBe('nastaleeq');
    });

    it('setUrduFont updates the state, remembers it and rejects unknown fonts', async () => {
        const { uiSlice, setUrduFont } = await load();
        let state = uiSlice.reducer(undefined, setUrduFont('naskh'));
        expect(state.urduFont).toBe('naskh');
        expect(Cookies.get('urduFont')).toBe('naskh');
        state = uiSlice.reducer(state, setUrduFont('wingdings'));
        expect(state.urduFont).toBe('naskh');
    });

    it('still works when the cookie jar throws', async () => {
        const guardedKeys = ['urduFont', 'uiTheme', 'i18nextLng'];
        vi.spyOn(Cookies, 'get').mockImplementation((key) => {
            if (guardedKeys.includes(key)) throw new Error('blocked');
            return undefined;
        });
        vi.spyOn(Cookies, 'set').mockImplementation((key) => {
            if (guardedKeys.includes(key)) throw new Error('blocked');
        });
        const { uiSlice, setUrduFont } = await load();
        const initial = uiSlice.reducer(undefined, { type: 'init' });
        expect(initial.urduFont).toBe('nastaleeq');
        expect(() => uiSlice.reducer(initial, setUrduFont('naskh'))).not.toThrow();
    });

    it('starts with the Nawishta theme and applies it to <html>', async () => {
        const { uiSlice } = await load();
        const state = uiSlice.reducer(undefined, { type: 'init' });
        expect(state.theme).toBe('nawishta');
        expect(document.documentElement.getAttribute('data-nw-theme')).toBe('nawishta');
    });

    it('restores a saved theme and ignores unknown ones', async () => {
        Cookies.set('uiTheme', 'dark');
        let { uiSlice } = await load();
        expect(uiSlice.reducer(undefined, { type: 'init' }).theme).toBe('dark');
        Cookies.set('uiTheme', 'neon');
        ({ uiSlice } = await load());
        expect(uiSlice.reducer(undefined, { type: 'init' }).theme).toBe('nawishta');
    });

    it('setTheme updates the state, remembers it and rejects unknown themes', async () => {
        const { uiSlice, setTheme } = await load();
        let state = uiSlice.reducer(undefined, setTheme('white'));
        expect(state.theme).toBe('white');
        expect(Cookies.get('uiTheme')).toBe('white');
        expect(document.documentElement.getAttribute('data-nw-theme')).toBe('white');
        state = uiSlice.reducer(state, setTheme('neon'));
        expect(state.theme).toBe('white');
    });
});
