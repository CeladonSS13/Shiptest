/**
 * Copyright (c) 2020 Aleksej Komarov
 * SPDX-License-Identifier: MIT
 */

/client/var/datum/tgui_panel/tgui_panel

/**
 * tgui panel / chat troubleshooting verb
 */
/client/verb/fix_tgui_panel()
// [/CELADON-EDIT] ещё одна вариация фиксчата. Если я не намудрил, то решит часть проблем
// [/CELADON-ADD]
	set name = "Fix chat New"
	set category = "Special Verbs"
	set waitfor = FALSE
	log_tgui(src, "Started fixing.", context = "verb/fix_tgui_panel")
	if(!tgui_panel || !istype(tgui_panel))
		log_tgui(src, "tgui_panel datum is missing", context = "verb/fix_tgui_panel")
		tgui_panel = new(src, "browseroutput")
	// Old chat stays visible until the new page is ready; the panel itself hides it
	winset(src, "output", "is-disabled=0;is-visible=1")
	winset(src, "browseroutput", "is-disabled=0;is-visible=1")
	tgui_panel.initialize_attempts = 0
	if(tgui_panel.is_ready())
		tgui_panel.send_roundrestart() // the old page flushes its chat history to storage on this message
		sleep(3)
	tgui_panel.initialize(force = TRUE)
// [/CELADON-REMOVE]
/*
	set name = "Fix chat"
	// set category = "OOC" // [CELADON-EDIT] - CELADON_QOL - Очистка вкладки ООС, перенос части в Special Verbs
	var/action
	log_tgui(src, "Started fixing.",
		context = "verb/fix_tgui_panel")
	// Not ready
	if(!tgui_panel?.is_ready())
		log_tgui(src, "Panel is not ready",
			context = "verb/fix_tgui_panel")
		tgui_panel.window.send_message("ping", force = TRUE)
		action = alert(src, "Method: Pinging the panel.\nWait a bit and tell me if it's fixed", "", "Fixed", "Nope")
		if(action == "Fixed")
			log_tgui(src, "Fixed by sending a ping",
				context = "verb/fix_tgui_panel")
			return
	// Catch all solution
	if(!tgui_panel || !istype(tgui_panel))
		log_tgui(src, "tgui_panel datum is missing",
			context = "verb/fix_tgui_panel")
		tgui_panel = new(src)
	tgui_panel.initialize(force = TRUE)
	// Force show the panel to see if there are any errors
	winset(src, "output", "is-disabled=1&is-visible=0")
	winset(src, "browseroutput", "is-disabled=0;is-visible=1")
	action = alert(src, "Method: Reinitializing the panel.\nWait a bit and tell me if it's fixed", "", "Fixed", "Nope")
	if(action == "Fixed")
		log_tgui(src, "Fixed by calling 'initialize'",
			context = "verb/fix_tgui_panel")
		return
	// Failed to fix
	action = alert(src, "Welp, I'm all out of ideas. Try closing BYOND and reconnecting.\nWe could also disable tgui_panel and re-enable the old UI", "", "Thanks anyways", "Switch to old UI")
	if (action == "Switch to old UI")
		winset(src, "output", "on-show=&is-disabled=0&is-visible=1")
		winset(src, "browseroutput", "is-disabled=1;is-visible=0")
	log_tgui(src, "Failed to fix.",
		context = "verb/fix_tgui_panel")
*/
// [/CELADON-EDIT]
