import React from 'react';
import {renderToString} from 'react-dom/server';
import {App} from '#landing-page';
export const render=(locale='pt')=>renderToString(<App locale={locale}/>);
