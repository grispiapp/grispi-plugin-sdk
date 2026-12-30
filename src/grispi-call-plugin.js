{// ================= Call Plugin Library =================
  const CALL_VERSION = "__VERSION__";
  if (typeof GrispiClient !== "function") {
    throw new Error('E6 GrispiClient is not defined. Call Plugin Library should be added to the page after GrispiClient is defined.');
  }

  if (GrispiClient.prototype.call) {
    throw new Error(`E7 GrispiCallClient is already defined. Existing version: '${GrispiClient.instance().callVersion}' and this version: '${CALL_VERSION}'.`);
  }

  // All phone numbers are in E164 format (+905051234567)
  function init() {

    // Grispi => iFrame XXXCall()
    // iFrame => Grispi CallXXX()

    GrispiClient.prototype.call = {

      messageHandler: function (e) {

        if ('grispi.call.request.makeCall' === e.data.type) {
          const phoneNumber = e.data.phoneNumber;
          const ticketKey = e.data.ticketKey;

          if (typeof phoneNumber !== 'string') {
            console.error(`Invalid phone number for 'grispi.call.request.makeCall': '${phoneNumber}'`)
          }
          this.makeCall(phoneNumber, ticketKey);
          return true;
        }

        if (e.data.type.startsWith('grispi.call.fn')) {
          const fnName = e.data.type.replace('grispi.call.fn.', '');

          // Optional method, plugins may not implement it
          if (fnName === 'callTicketCreated') {
            this.callTicketCreated?.(e.data.callId, e.data.ticketKey);
            return true;
          }

          if (typeof this[fnName] === 'function') {
            this[fnName].apply(this, e.data.parameters);
          }
          return true;
        }

        return false;
      },

      // Make sure all XXXCall methods are implemented by the plugin
      validateImplementation: function() {
        // Note that at this point: this === GrispiClient.instance().call

        // Following methods are expected to be implemented by the plugin.
        // Following methods will be called by the parent page (Grispi UI) in order to execute an action.
        // Data flow: Grispi => Library
        // In Grispi, you're expected to call following functions by sending a specific message to the plugin iframe as follows:
        // iFrameEl.current.contentWindow.postMessage({type: 'grispi.call.fn.<function_name>', parameters: [...]}, targetOrigin);
        const requiredMethods = {
          'makeCall': false,  // has 2 parameters (string, string): phone number in E164 format, ticket key (optional)
          'answerCall': false,// has no parameter
          'hangupCall': false,// has no parameter
          'muteCall': false,  // has no parameter
          'unmuteCall': false,// has no parameter
          'holdCall': false,  // has no parameter
          'unholdCall': false,// has no parameter
          'setStatus': false, // has 1 parameter (string): the status
          'userIdentifiedForCall': false, // has 1 parameter (object): the user
        };

        const missingMethods = [];

        Object.keys(requiredMethods).forEach(methodName => {
          if (typeof this[methodName] !== 'function') {
            missingMethods.push(methodName)
          }
        });

        if (missingMethods.length === 0) return true;

        throw new Error(`E8 Following methods are not implemented.\n${missingMethods.join(', ')}\nImplement them via 'GrispiClient.prototype.call.<methodName> = aFunction'`);
      },

      // Following methods will be called by plugin code in order to inform the parent page (Grispi UI) about an event or to retrieve some info
      // Data flow: Library => Grispi
      // ----------------
      callIncoming: function (phoneNumber, extras) {
        sendMessage('grispi.call.event.incoming', {phoneNumber, extras});
        // Grispi window should handle grispi.call.event.incoming event and send a request to backend to initiate upsert ticket operation for phone number
      },
      /**
       * Outgoing call has ringtone and not answered yet by the customer
       * @param phoneNumber
       * @param extras
       */
      callDialing: function (phoneNumber, extras) {
        sendMessage('grispi.call.event.dialing', {phoneNumber, extras});
      },
      /**
       * This method should be called when an incoming call answered or an outgoing call is started (even in ringing state)
       * @param callData object
       * callData = {
       *              callId: string
       *              direction: 'OUTBOUND' | 'INBOUND',
       *              source: string (if this is a phone number should be in E164 format)
       *              destination: string (if this is a phone number should be in E164 format)
       *              ticketKey: string (optional) if present it means the call is made for a ticket
       *            }
       */
      callStarted: function (callData) {
        sendMessage('grispi.call.event.started', {callData});
      },
      callEnded: function (phoneNumber, extras) {
        sendMessage('grispi.call.event.ended', {phoneNumber, extras});
      },
      callHeld: function (phoneNumber, extras) {
        sendMessage('grispi.call.event.held', {phoneNumber, extras});
      },
      callUnheld: function (phoneNumber, extras) {
        sendMessage('grispi.call.event.unheld', {phoneNumber, extras});
      },
      statusSet: function (status, extras) {
        //TODO validate status string
        sendMessage('grispi.call.event.statusSet', {status, extras});
      },
      /**
       * Grispi disables these statuses for the agent. Call this before the first statusSet().
       * @param statuses string[] for example ['inboundOnline', 'outboundOnline']
       */
      setUnsupportedStatuses: function (statuses) {
        sendMessage('grispi.call.event.unsupportedStatuses', {statuses});
      },

    };

    Object.defineProperty(GrispiClient.instance(), 'callVersion', {
      value: CALL_VERSION,
      writable: false
    });
  }

  init();

  console.log(`GrispiCallClient v${CALL_VERSION} (using GrispiClient v${GrispiClient.instance().version}) initialized successfully.`)
}// end of client library
