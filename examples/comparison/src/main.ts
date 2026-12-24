import { mount, type Component } from 'svelte'
import './styles.css'

const versions = import.meta.glob<{ default: Component }>('./*/App.svelte')
const name = new URLSearchParams(location.search).get('v') ?? 'con-lib-con-bits'
const load = versions[`./${name}/App.svelte`]
if (load) mount((await load()).default, { target: document.getElementById('app')! })
